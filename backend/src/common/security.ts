import crypto from "node:crypto";
import type { RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { config } from "../config.js";

export const globalLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again later." },
});

export const analyticsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Analytics rate limit exceeded." },
});

export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

export const hashIp = (ip: string | undefined): string =>
  crypto
    .createHash("sha256")
    .update(`${ip ?? "unknown"}:${config.jwtAccessSecret}`)
    .digest("hex")
    .slice(0, 32);

export const hashToken = (token: string): string =>
  crypto.createHash("sha256").update(token).digest("hex");

/** Reject oversized JSON bodies early (defense in depth with express.json limit). */
export const rejectSuspiciousPayload: RequestHandler = (req, res, next) => {
  const contentLength = Number(req.headers["content-length"] ?? 0);
  if (contentLength > 1_000_000) {
    res.status(413).json({ error: "Payload too large" });
    return;
  }
  next();
};
