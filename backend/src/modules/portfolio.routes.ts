import { Router } from "express";
import {
  Capability,
  Experience,
  Leadership,
  Navigation,
  Project,
  ProofPoint,
  SiteSettings,
} from "../db/models.js";
import {
  mapCapability,
  mapExperience,
  mapLeadership,
  mapNav,
  mapProject,
  mapProof,
  mapSettings,
} from "../common/mappers.js";

export const portfolioRouter = Router();

portfolioRouter.get("/portfolio", async (_req, res) => {
  const settingsDoc = await SiteSettings.findOne().lean();
  const settings = mapSettings(settingsDoc);
  if (!settings) {
    res.status(404).json({ error: "Site settings not found" });
    return;
  }

  const [proofPoints, projects, experience, leadership, capabilities, navigation] =
    await Promise.all([
      ProofPoint.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
      Project.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
      Experience.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
      Leadership.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
      Capability.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
      Navigation.find({ status: "published" }).sort({ sortOrder: 1 }).lean(),
    ]);

  res.json({
    settings,
    proofPoints: proofPoints.map(mapProof),
    projects: projects.map(mapProject),
    experience: experience.map(mapExperience),
    leadership: leadership.map(mapLeadership),
    capabilities: capabilities.map(mapCapability),
    navigation: navigation.map(mapNav),
  });
});

portfolioRouter.get("/projects/:slug", async (req, res) => {
  const doc = await Project.findOne({
    slug: req.params.slug,
    status: "published",
  }).lean();
  const project = mapProject(doc);

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  const media = (doc?.media || []).map(
    (m: {
      _id: string;
      url?: string;
      alt?: string | null;
      kind?: string;
      sortOrder?: number;
    }) => ({
      id: m._id,
      projectId: project.id,
      url: m.url,
      alt: m.alt,
      kind: m.kind,
      sortOrder: m.sortOrder,
    })
  );

  res.json({ ...project, media });
});
