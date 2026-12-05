import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from "../shared/utils.js";
import { User, RefreshToken } from "../db/models.js";
import {
  requireAuth,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  type AuthPayload,
} from "../common/auth.js";
import { authLimiter, hashToken } from "../common/security.js";
import { writeAudit } from "../common/audit.js";
import { config } from "../config.js";

export const authRouter = Router();

/** Valid bcrypt hash so missing-user logins still pay hashing cost (timing). */
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("__timing_dummy__", 12);

function cookieBase() {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: (config.isProd ? "strict" : "lax") as "strict" | "lax",
  };
}

function setAuthCookies(
  res: import("express").Response,
  accessToken: string,
  refreshToken: string
) {
  res.cookie("access_token", accessToken, {
    ...cookieBase(),
    maxAge: 15 * 60 * 1000,
    path: "/api",
  });
  res.cookie("refresh_token", refreshToken, {
    ...cookieBase(),
    maxAge: config.refreshTtlDays * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  });
}

function clearAuthCookies(res: import("express").Response) {
  res.clearCookie("access_token", { path: "/api" });
  res.clearCookie("refresh_token", { path: "/api/auth" });
}

function issueSession(
  res: import("express").Response,
  user: { _id: string; email: string; role: string; name?: string }
) {
  const payload: AuthPayload = {
    sub: user._id,
    email: user.email,
    role: user.role as "admin",
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const expires = new Date();
  expires.setDate(expires.getDate() + config.refreshTtlDays);

  return RefreshToken.create({
    _id: uuid(),
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: expires,
  }).then(() => {
    setAuthCookies(res, accessToken, refreshToken);

    res.json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name || "",
      },
      accessToken,
    });
  });
}

authRouter.get("/registration-status", async (_req, res) => {
  const userCount = await User.countDocuments();
  res.json({
    open: config.allowPublicRegistration || userCount === 0,
    bootstrap: userCount === 0,
  });
});

authRouter.post("/register", authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid registration payload",
      details: parsed.error.flatten(),
    });
    return;
  }

  const userCount = await User.countDocuments();
  const allowed = config.allowPublicRegistration || userCount === 0;
  if (!allowed) {
    res.status(403).json({
      error: "Registration is closed. Ask an existing admin for access.",
    });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  const id = uuid();
  const passwordHash = bcrypt.hashSync(parsed.data.password, 12);
  const user = await User.create({
    _id: id,
    name: parsed.data.name,
    email,
    passwordHash,
    role: "admin",
  });

  writeAudit(id, "register", "user", id);
  await issueSession(res, {
    _id: user._id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
});

authRouter.post("/login", authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid credentials payload", details: parsed.error.flatten() });
    return;
  }

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
  const hash = user?.passwordHash || DUMMY_PASSWORD_HASH;
  const ok = bcrypt.compareSync(parsed.data.password, hash);

  if (!user || !ok) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  writeAudit(user._id, "login", "user", user._id);
  await issueSession(res, {
    _id: user._id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
});

authRouter.post("/refresh", authLimiter, async (req, res) => {
  const token = req.cookies?.refresh_token as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Refresh token missing" });
    return;
  }

  try {
    const payload = verifyRefreshToken(token);
    const stored = await RefreshToken.findOne({
      tokenHash: hashToken(token),
      userId: payload.sub,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!stored) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Refresh token revoked or expired" });
      return;
    }

    const dbUser = await User.findById(payload.sub).lean();
    if (!dbUser || dbUser.role !== "admin") {
      clearAuthCookies(res);
      res.status(401).json({ error: "Account no longer valid" });
      return;
    }

    await RefreshToken.deleteOne({ _id: stored._id });
    const nextPayload: AuthPayload = {
      sub: dbUser._id,
      email: dbUser.email,
      role: "admin",
    };
    const accessToken = signAccessToken(nextPayload);
    const refreshToken = signRefreshToken(nextPayload);
    const expires = new Date();
    expires.setDate(expires.getDate() + config.refreshTtlDays);
    await RefreshToken.create({
      _id: uuid(),
      userId: payload.sub,
      tokenHash: hashToken(refreshToken),
      expiresAt: expires,
    });

    setAuthCookies(res, accessToken, refreshToken);
    res.json({ accessToken });
  } catch {
    clearAuthCookies(res);
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

authRouter.post("/logout", requireAuth, async (req, res) => {
  const token = req.cookies?.refresh_token as string | undefined;
  if (token) {
    await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
  }
  writeAudit(req.user?.sub, "logout", "user", req.user?.sub);
  clearAuthCookies(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const doc = await User.findById(req.user!.sub).lean();
  if (!doc) {
    res.status(401).json({ error: "Account not found" });
    return;
  }
  res.json({
    user: {
      id: req.user!.sub,
      email: req.user!.email,
      role: req.user!.role,
      name: doc.name || "",
    },
  });
});

authRouter.post("/change-password", requireAuth, authLimiter, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid password payload",
      details: parsed.error.flatten(),
    });
    return;
  }

  const { currentPassword, newPassword } = parsed.data;
  if (currentPassword === newPassword) {
    res.status(400).json({
      error: "New password must be different from your current password",
    });
    return;
  }

  const user = await User.findById(req.user!.sub);
  if (!user) {
    res.status(404).json({ error: "Account not found" });
    return;
  }

  if (!bcrypt.compareSync(currentPassword, user.passwordHash)) {
    res.status(401).json({ error: "Current password is incorrect" });
    return;
  }

  user.passwordHash = bcrypt.hashSync(newPassword, 12);
  await user.save();

  const current = req.cookies?.refresh_token as string | undefined;
  if (current) {
    await RefreshToken.deleteMany({
      userId: user._id,
      tokenHash: { $ne: hashToken(current) },
    });
  } else {
    await RefreshToken.deleteMany({ userId: user._id });
  }

  writeAudit(user._id, "change_password", "user", user._id);
  res.json({ ok: true });
});
