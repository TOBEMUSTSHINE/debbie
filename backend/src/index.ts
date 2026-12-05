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

async function main() {
  await connectDb();

  const app = express();
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      // API returns JSON; keep CSP tight for any HTML error surfaces.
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
        // Non-browser clients (health checks, webhooks) omit Origin — allow those.
        // Browser cross-origin calls must match CORS_ORIGINS.
        if (!origin || config.corsOrigins.includes(origin)) {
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

  // Hide tech stack fingerprinting
  app.disable("x-powered-by");

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "debbie-api", db: "mongodb" });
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
      res.status(500).json({ error: "Internal server error" });
    }
  );

  app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start API", err);
  process.exit(1);
});
