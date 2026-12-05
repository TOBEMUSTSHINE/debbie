import { Router } from "express";
import { MediaAsset } from "../db/models.js";
import { requireAdmin } from "../common/auth.js";
import { writeAudit } from "../common/audit.js";

export const mediaRouter = Router();

mediaRouter.get("/", requireAdmin, async (_req, res) => {
  const assets = await MediaAsset.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({
    assets: assets.map((a) => ({
      id: a._id,
      filename: a.filename,
      originalName: a.originalName,
      mimeType: a.mimeType,
      size: a.size,
      url: a.url,
      createdAt: a.createdAt
        ? new Date(a.createdAt).toISOString()
        : undefined,
    })),
  });
});

mediaRouter.delete("/:id", requireAdmin, async (req, res) => {
  const asset = await MediaAsset.findByIdAndDelete(req.params.id).lean();
  if (!asset) {
    res.status(404).json({ error: "Asset not found" });
    return;
  }
  writeAudit(req.user?.sub, "delete", "media", String(asset._id));
  res.json({ ok: true });
});
