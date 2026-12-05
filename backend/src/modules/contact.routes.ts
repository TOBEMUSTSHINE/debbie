import { Router } from "express";
import { v4 as uuid } from "uuid";
import { contactSchema } from "../shared/utils.js";
import { ContactMessage, SiteSettings } from "../db/models.js";
import { requireAdmin } from "../common/auth.js";
import { contactLimiter } from "../common/security.js";
import { mapContactMessage } from "../common/mappers.js";
import {
  buildWhatsAppDeepLink,
  resolveAdminWhatsApp,
} from "../services/whatsapp.js";

export const contactRouter = Router();

contactRouter.post("/", contactLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid message", details: parsed.error.flatten() });
    return;
  }

  if (parsed.data.honeypot) {
    res.status(201).json({ ok: true });
    return;
  }

  const settings = await SiteSettings.findOne().lean();
  const adminWa = resolveAdminWhatsApp(settings?.whatsapp);
  const id = uuid();

  const whatsappUrl = adminWa
    ? buildWhatsAppDeepLink({
        to: adminWa,
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
      })
    : null;

  await ContactMessage.create({
    _id: id,
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
    read: false,
    whatsappSent: Boolean(whatsappUrl),
  });

  // Do not return admin WhatsApp number/deep-link from the API — phone may
  // already be public via portfolio settings; client builds the link locally.
  res.status(201).json({
    ok: true,
    id,
    whatsappSent: Boolean(whatsappUrl),
  });
});

contactRouter.get("/", requireAdmin, async (_req, res) => {
  const messages = await ContactMessage.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ messages: messages.map(mapContactMessage) });
});

contactRouter.patch("/:id/read", requireAdmin, async (req, res) => {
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
