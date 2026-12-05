import { Router } from "express";
import { v4 as uuid } from "uuid";
import { projectSchema, siteSettingsUpdateSchema, slugify } from "../shared/utils.js";
import {
  AuditLog,
  Capability,
  ContactMessage,
  Experience,
  Leadership,
  Navigation,
  Project,
  ProofPoint,
  SiteSettings,
} from "../db/models.js";
import { requireAdmin } from "../common/auth.js";
import { writeAudit } from "../common/audit.js";
import {
  mapCapability,
  mapContactMessage,
  mapExperience,
  mapLeadership,
  mapNav,
  mapProject,
  mapProof,
  mapSettings,
} from "../common/mappers.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get("/portfolio", async (_req, res) => {
  const [
    settings,
    proofPoints,
    projects,
    experience,
    leadership,
    capabilities,
    navigation,
  ] = await Promise.all([
    SiteSettings.findOne().lean(),
    ProofPoint.find().sort({ sortOrder: 1 }).lean(),
    Project.find().sort({ sortOrder: 1 }).lean(),
    Experience.find().sort({ sortOrder: 1 }).lean(),
    Leadership.find().sort({ sortOrder: 1 }).lean(),
    Capability.find().sort({ sortOrder: 1 }).lean(),
    Navigation.find().sort({ sortOrder: 1 }).lean(),
  ]);

  res.json({
    settings: mapSettings(settings),
    proofPoints: proofPoints.map(mapProof),
    projects: projects.map(mapProject),
    experience: experience.map(mapExperience),
    leadership: leadership.map(mapLeadership),
    capabilities: capabilities.map(mapCapability),
    navigation: navigation.map(mapNav),
  });
});

adminRouter.get("/messages", async (_req, res) => {
  const messages = await ContactMessage.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  res.json({ messages: messages.map(mapContactMessage) });
});

adminRouter.patch("/messages/read-all", async (_req, res) => {
  await ContactMessage.updateMany({ read: false }, { read: true });
  res.json({ ok: true });
});

adminRouter.patch("/messages/:id/read", async (req, res) => {
  const updated = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true }
  ).lean();
  if (!updated) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  res.json(mapContactMessage(updated));
});

adminRouter.delete("/messages/:id", async (req, res) => {
  const result = await ContactMessage.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  writeAudit(req.user?.sub, "delete", "contact_message", req.params.id);
  res.json({ ok: true });
});

function safeOptionalUrl(raw: unknown): string | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null || raw === "") return null;
  const value = String(raw).trim();
  const lower = value.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return null;
  }
  if (value.startsWith("/")) return value.slice(0, 1000);
  if (/^https:\/\//i.test(value)) return value.slice(0, 1000);
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(value)) {
    return value.slice(0, 1000);
  }
  return null;
}

adminRouter.patch("/settings", async (req, res) => {
  const parsed = siteSettingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid settings", details: parsed.error.flatten() });
    return;
  }

  const current = await SiteSettings.findOne();
  if (!current) {
    res.status(404).json({ error: "Settings missing" });
    return;
  }

  const data = { ...parsed.data };
  for (const key of [
    "portraitUrl",
    "cvUrl",
    "socialUrl",
    "ogImageUrl",
  ] as const) {
    if (key in data) {
      (data as Record<string, unknown>)[key] = safeOptionalUrl(
        (data as Record<string, unknown>)[key]
      );
    }
  }

  Object.assign(current, data);
  await current.save();
  writeAudit(req.user?.sub, "update", "site_settings", String(current._id), data);
  res.json(mapSettings(current.toObject()));
});

adminRouter.put("/proof-points", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) {
    res.status(400).json({ error: "Expected { items: [] }" });
    return;
  }

  await ProofPoint.deleteMany({});
  await ProofPoint.insertMany(
    items.map((item: Record<string, unknown>, i: number) => ({
      _id: String(item.id ?? uuid()),
      metric: String(item.metric ?? "").slice(0, 80),
      label: String(item.label ?? "").slice(0, 160),
      context: String(item.context ?? "").slice(0, 1000),
      sortOrder: Number(item.sortOrder ?? i),
      status: item.status === "draft" ? "draft" : "published",
    }))
  );
  writeAudit(req.user?.sub, "replace", "proof_points");
  const proofPoints = await ProofPoint.find().sort({ sortOrder: 1 }).lean();
  res.json({ proofPoints: proofPoints.map(mapProof) });
});

adminRouter.post("/projects", async (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid project", details: parsed.error.flatten() });
    return;
  }
  const data = parsed.data;
  const id = uuid();
  const slug = data.slug?.trim() || slugify(data.title);
  try {
    await Project.create({
      _id: id,
      slug,
      title: data.title,
      subtitle: data.subtitle ?? null,
      category: data.category ?? null,
      organization: data.organization ?? null,
      role: data.role ?? null,
      dates: data.dates ?? null,
      summary: data.summary,
      context: data.context ?? null,
      contribution: data.contribution ?? null,
      strategy: data.strategy ?? null,
      execution: data.execution ?? null,
      outcome: data.outcome ?? null,
      reflection: data.reflection ?? null,
      coverImageUrl: safeOptionalUrl(data.coverImageUrl) ?? null,
      externalUrl: safeOptionalUrl(data.externalUrl) ?? null,
      featured: Boolean(data.featured),
      sortOrder: data.sortOrder ?? 0,
      status: data.status ?? "published",
      media: [],
    });
  } catch {
    res.status(409).json({ error: "Slug already exists" });
    return;
  }
  writeAudit(req.user?.sub, "create", "project", id);
  const created = await Project.findById(id).lean();
  res.status(201).json(mapProject(created));
});

adminRouter.patch("/projects/:id", async (req, res) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  const parsed = projectSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid project", details: parsed.error.flatten() });
    return;
  }
  const data = { ...parsed.data };
  if ("coverImageUrl" in data) {
    data.coverImageUrl = safeOptionalUrl(data.coverImageUrl) ?? null;
  }
  if ("externalUrl" in data) {
    data.externalUrl = safeOptionalUrl(data.externalUrl) ?? null;
  }
  Object.assign(existing, data);
  try {
    await existing.save();
  } catch {
    res.status(409).json({ error: "Slug conflict" });
    return;
  }
  writeAudit(req.user?.sub, "update", "project", req.params.id, parsed.data);
  res.json(mapProject(existing.toObject()));
});

adminRouter.delete("/projects/:id", async (req, res) => {
  const result = await Project.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  writeAudit(req.user?.sub, "delete", "project", req.params.id);
  res.json({ ok: true });
});

adminRouter.put("/experience", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) {
    res.status(400).json({ error: "Expected { items: [] }" });
    return;
  }
  await Experience.deleteMany({});
  await Experience.insertMany(
    items.map((item: Record<string, unknown>, i: number) => ({
      _id: String(item.id ?? uuid()),
      organization: String(item.organization ?? "").slice(0, 200),
      title: String(item.title ?? "").slice(0, 200),
      employmentType: item.employmentType ?? null,
      startDate: String(item.startDate ?? ""),
      endDate: item.endDate ?? null,
      summary: String(item.summary ?? "").slice(0, 2000),
      highlights: item.highlights ?? null,
      sortOrder: Number(item.sortOrder ?? i),
      status: item.status === "draft" ? "draft" : "published",
    }))
  );
  writeAudit(req.user?.sub, "replace", "experience");
  res.json({ ok: true });
});

adminRouter.put("/leadership", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) {
    res.status(400).json({ error: "Expected { items: [] }" });
    return;
  }
  await Leadership.deleteMany({});
  await Leadership.insertMany(
    items.map((item: Record<string, unknown>, i: number) => ({
      _id: String(item.id ?? uuid()),
      organization: String(item.organization ?? "").slice(0, 200),
      title: String(item.title ?? "").slice(0, 200),
      startDate: String(item.startDate ?? ""),
      endDate: item.endDate ?? null,
      summary: String(item.summary ?? "").slice(0, 2000),
      sortOrder: Number(item.sortOrder ?? i),
      status: item.status === "draft" ? "draft" : "published",
    }))
  );
  writeAudit(req.user?.sub, "replace", "leadership");
  res.json({ ok: true });
});

adminRouter.put("/capabilities", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) {
    res.status(400).json({ error: "Expected { items: [] }" });
    return;
  }
  await Capability.deleteMany({});
  await Capability.insertMany(
    items.map((item: Record<string, unknown>, i: number) => ({
      _id: String(item.id ?? uuid()),
      groupName: String(item.groupName ?? "").slice(0, 120),
      title: String(item.title ?? "").slice(0, 160),
      description: String(item.description ?? "").slice(0, 1000),
      sortOrder: Number(item.sortOrder ?? i),
      status: item.status === "draft" ? "draft" : "published",
    }))
  );
  writeAudit(req.user?.sub, "replace", "capabilities");
  res.json({ ok: true });
});

function safePublicHref(raw: unknown): string {
  const href = String(raw ?? "").trim().slice(0, 200);
  if (!href) return "/";
  const lower = href.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "/";
  }
  if (href.startsWith("/")) return href;
  if (/^https:\/\//i.test(href)) return href;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(href)) return href;
  return "/";
}

adminRouter.put("/navigation", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) {
    res.status(400).json({ error: "Expected { items: [] }" });
    return;
  }
  await Navigation.deleteMany({});
  await Navigation.insertMany(
    items.map((item: Record<string, unknown>, i: number) => ({
      _id: String(item.id ?? uuid()),
      label: String(item.label ?? "").slice(0, 80),
      href: safePublicHref(item.href),
      sortOrder: Number(item.sortOrder ?? i),
      status: item.status === "draft" ? "draft" : "published",
    }))
  );
  writeAudit(req.user?.sub, "replace", "navigation");
  res.json({ ok: true });
});

adminRouter.get("/audit", async (_req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({
    logs: logs.map((l) => ({
      id: l._id,
      userId: l.userId,
      action: l.action,
      entity: l.entity,
      entityId: l.entityId,
      metaJson: l.meta ? JSON.stringify(l.meta) : null,
      createdAt: l.createdAt
        ? new Date(l.createdAt).toISOString()
        : undefined,
    })),
  });
});
