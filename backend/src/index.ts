import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { createRouteHandler } from "uploadthing/express";
import { config } from "./config.js";
import { connectDb } from "./db/client.js";
import { globalLimiter, rejectSuspiciousPayload } from "./common/security.js";
import { authRouter } from "./modules/auth.routes.js";
import { portfolioRouter } from "./modules/portfolio.routes.js";
import { analyticsRouter } from "./modules/analytics.routes.js";
import { contactRouter } from "./modules/contact.routes.js";
import { adminRouter } from "./modules/admin.routes.js";
import { mediaRouter } from "./modules/media.routes.js";
import { uploadRouter } from "./uploadthing.js";

const app = express();
app.set("trust proxy", 1);

let dbReady: Promise<unknown> | null = null;
function ensureDb(): Promise<unknown> {
  if (!dbReady) {
    dbReady = connectDb().catch((err) => {
      // Allow a later request to retry after Atlas/network is fixed.
      dbReady = null;
      throw err;
    });
  }
  return dbReady;
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'none'"],
      },
    },
    referrerPolicy: { policy: "no-referrer" },
  })
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || config.corsOrigins.includes(origin)) {
        cb(null, true);
        return;
      }
      if (process.env.VERCEL_URL && origin === `https://${process.env.VERCEL_URL}`) {
        cb(null, true);
        return;
      }
      cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "200kb" }));
app.use(cookieParser());
app.use(rejectSuspiciousPayload);
app.use(globalLimiter);
app.disable("x-powered-by");

// Liveness without DB — Render/Vercel can detect an open port.
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "debbie-api" });
});

app.use((req, res, next) => {
  if (req.path === "/api/health") {
    next();
    return;
  }
  void ensureDb()
    .then(() => next())
    .catch((err) => next(err));
});

app.use("/api/auth", authRouter);
app.use("/api", portfolioRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin", adminRouter);
app.use("/api/media", mediaRouter);

app.use(
  "/api/uploadthing",
  createRouteHandler({
    router: uploadRouter,
    config: {
      token: config.uploadthingToken || undefined,
    },
  })
);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err.message === "Not allowed by CORS") {
      res.status(403).json({ error: "CORS blocked" });
      return;
    }
    console.error(err);
    const isMongo =
      err.name === "MongooseServerSelectionError" ||
      /Mongo|whitelist|IP/i.test(err.message);
    res.status(isMongo ? 503 : 500).json({
      error: isMongo
        ? "Database unavailable. Check MongoDB Atlas Network Access (allow 0.0.0.0/0 for Render)."
        : "Internal server error",
    });
  }
);

export default app;

// Local / Render: bind immediately so the host detects an open port.
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
  void ensureDb().catch((err) => {
    console.error(
      "MongoDB not connected yet (API is up; requests needing DB will retry):",
      err.message
    );
  });
}
