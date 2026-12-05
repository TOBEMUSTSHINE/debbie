import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const isProd = (process.env.NODE_ENV ?? "development") === "production";

const WEAK_SECRETS = new Set([
  "dev-access-secret-change-in-production-32",
  "dev-refresh-secret-change-in-production-32",
  "change-me-access-secret-min-32-chars!!",
  "change-me-refresh-secret-min-32-chars!",
  "ChangeMeStrongPass123!",
]);

const required = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value) throw new Error(`Missing required env: ${key}`);
  return value;
};

const requireSecret = (key: string, fallback?: string): string => {
  const value = required(key, isProd ? undefined : fallback);
  if (isProd && (value.length < 32 || WEAK_SECRETS.has(value))) {
    throw new Error(
      `${key} must be a unique secret of at least 32 characters in production`
    );
  }
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  mongoUri: required(
    "MONGODB_URI",
    "mongodb://127.0.0.1:27017/debbie"
  ),
  mongoDbName: process.env.MONGODB_DB_NAME ?? "debbie",
  jwtAccessSecret: requireSecret(
    "JWT_ACCESS_SECRET",
    "dev-access-secret-change-in-production-32"
  ),
  jwtRefreshSecret: requireSecret(
    "JWT_REFRESH_SECRET",
    "dev-refresh-secret-change-in-production-32"
  ),
  accessTtl: "15m",
  refreshTtlDays: 7,
  adminEmail: required("ADMIN_EMAIL", "admin@debbieakomolafe.com"),
  adminPassword: required("ADMIN_PASSWORD", "ChangeMeStrongPass123!"),
  corsOrigins: (process.env.CORS_ORIGINS ??
    "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  uploadthingToken: process.env.UPLOADTHING_TOKEN ?? "",
  whatsappAdminTo: process.env.WHATSAPP_ADMIN_TO ?? "",
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900_000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX ?? 200),
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX ?? 20),
  /** When true, anyone can create an admin. Otherwise only allowed if no users exist. */
  allowPublicRegistration: process.env.ALLOW_PUBLIC_REGISTRATION === "true",
  isProd,
};

if (config.isProd && WEAK_SECRETS.has(config.adminPassword)) {
  throw new Error("ADMIN_PASSWORD must be changed before production");
}
