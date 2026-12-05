import { Router } from "express";
import { v4 as uuid } from "uuid";
import { analyticsEventSchema } from "../shared/utils.js";
import { AnalyticsEvent } from "../db/models.js";
import { requireAdmin } from "../common/auth.js";
import { analyticsLimiter, hashIp } from "../common/security.js";

export const analyticsRouter = Router();

analyticsRouter.post("/events", analyticsLimiter, async (req, res) => {
  const parsed = analyticsEventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid event", details: parsed.error.flatten() });
    return;
  }

  const { eventType, path, referrer, meta, visitorId } = parsed.data;
  await AnalyticsEvent.create({
    _id: uuid(),
    eventType,
    path: path ?? null,
    referrer: referrer ?? null,
    visitorId: visitorId ?? null,
    userAgent: (req.headers["user-agent"] ?? "").slice(0, 300),
    ipHash: hashIp(req.ip),
    meta: meta ?? null,
  });

  res.status(201).json({ ok: true });
});

analyticsRouter.get("/summary", requireAdmin, async (_req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [
    totalPageViews,
    uniqueVisitors,
    ctaClicks,
    projectOpens,
    cvDownloads,
    topPages,
    topProjects,
    recentEvents,
    viewsByDay,
  ] = await Promise.all([
    AnalyticsEvent.countDocuments({ eventType: "page_view" }),
    AnalyticsEvent.distinct("visitorId", {
      visitorId: { $ne: null },
    }).then((ids) => ids.filter(Boolean).length),
    AnalyticsEvent.countDocuments({
      eventType: { $in: ["cta_click", "contact_click"] },
    }),
    AnalyticsEvent.countDocuments({ eventType: "project_open" }),
    AnalyticsEvent.countDocuments({ eventType: "cv_download" }),
    AnalyticsEvent.aggregate([
      { $match: { eventType: "page_view", path: { $ne: null } } },
      { $group: { _id: "$path", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { path: "$_id", count: 1, _id: 0 } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { eventType: "project_open", "meta.slug": { $exists: true } } },
      { $group: { _id: "$meta.slug", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { slug: "$_id", count: 1, _id: 0 } },
    ]),
    AnalyticsEvent.find()
      .sort({ createdAt: -1 })
      .limit(25)
      .lean()
      .then((rows) =>
        rows.map((r) => ({
          id: r._id,
          eventType: r.eventType,
          path: r.path,
          createdAt: r.createdAt
            ? new Date(r.createdAt).toISOString()
            : undefined,
        }))
      ),
    AnalyticsEvent.aggregate([
      {
        $match: {
          eventType: "page_view",
          createdAt: { $gte: since },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { date: "$_id", count: 1, _id: 0 } },
    ]),
  ]);

  res.json({
    totalPageViews,
    uniqueVisitors,
    ctaClicks,
    projectOpens,
    cvDownloads,
    topPages,
    topProjects,
    recentEvents,
    viewsByDay,
  });
});
