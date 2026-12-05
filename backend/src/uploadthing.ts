import { createUploadthing, type FileRouter } from "uploadthing/express";
import { v4 as uuid } from "uuid";
import { verifyAccessToken } from "./common/auth.js";
import { MediaAsset, User } from "./db/models.js";
import { writeAudit } from "./common/audit.js";
import { config } from "./config.js";

const f = createUploadthing();

if (config.isProd && !config.uploadthingToken) {
  throw new Error("UPLOADTHING_TOKEN is required in production");
}

async function authFromReq(req: { headers: Record<string, unknown> }) {
  const header = String(req.headers.authorization || "");
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new Error("Unauthorized");
  const payload = verifyAccessToken(token);
  if (payload.role !== "admin") throw new Error("Forbidden");
  const user = await User.findById(payload.sub).lean();
  if (!user || user.role !== "admin") throw new Error("Forbidden");
  return payload;
}

export const uploadRouter = {
  mediaUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 5 },
    video: { maxFileSize: "64MB", maxFileCount: 2 },
    pdf: { maxFileSize: "8MB", maxFileCount: 2 },
  })
    .middleware(async ({ req }) => {
      const user = await authFromReq(
        req as { headers: Record<string, unknown> }
      );
      return { userId: user.sub };
    })
    .onUploadComplete(async ({ file, metadata }) => {
      const id = uuid();
      await MediaAsset.create({
        _id: id,
        filename: file.name,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        url: file.ufsUrl || file.url,
        key: file.key,
      });
      writeAudit(metadata.userId, "upload", "media", id, {
        url: file.ufsUrl || file.url,
        key: file.key,
      });
      return { id, url: file.ufsUrl || file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;
