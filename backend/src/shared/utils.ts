import { z } from "zod";

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const bounceTransition = {
  type: "spring" as const,
  stiffness: 400,
  damping: 12,
  mass: 0.8,
};

export const softSpring = {
  type: "spring" as const,
  duration: 1,
  bounce: 0.35,
};

export const fadeUp = {
  initial: { y: 24, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: 0.2 },
};

const strongPassword = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .max(128)
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[0-9]/, "Password must include a number");

export const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(254),
  password: strongPassword,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: strongPassword,
});

export const analyticsEventSchema = z.object({
  eventType: z.enum([
    "page_view",
    "cta_click",
    "project_open",
    "video_play",
    "cv_download",
    "contact_click",
  ]),
  path: z.string().max(500).optional(),
  referrer: z.string().max(1000).optional(),
  meta: z
    .record(z.unknown())
    .optional()
    .refine(
      (m) => !m || JSON.stringify(m).length <= 1500,
      "meta payload too large"
    ),
  visitorId: z.string().max(128).optional(),
});

export const contactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  message: z.string().min(10).max(5000),
  honeypot: z.string().max(200).optional(),
});

/** http(s) or site-relative paths only — rejects javascript:/data:/etc. */
export const safePublicUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) =>
      v.startsWith("/") ||
      /^https:\/\//i.test(v) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(v),
    "URL must be https or a relative path"
  );

export const optionalSafeUrl = z
  .union([safePublicUrl, z.literal(""), z.null()])
  .optional()
  .transform((v) => (v === "" ? null : v));

export const siteSettingsUpdateSchema = z.object({
  siteName: z.string().min(1).max(120).optional(),
  professionalTitle: z.string().min(1).max(200).optional(),
  location: z.string().min(1).max(120).optional(),
  heroHeadline: z.string().min(1).max(500).optional(),
  heroSupporting: z.string().min(1).max(1000).optional(),
  primaryCtaLabel: z.string().min(1).max(80).optional(),
  secondaryCtaLabel: z.string().min(1).max(80).optional(),
  tertiaryCtaLabel: z.string().max(80).nullable().optional(),
  closingCtaHeadline: z.string().min(1).max(300).optional(),
  closingCtaBody: z.string().min(1).max(1000).optional(),
  email: z.string().email().optional(),
  phonePrimary: z.string().min(5).max(40).optional(),
  phoneSecondary: z.string().max(40).nullable().optional(),
  whatsapp: z.string().min(5).max(40).optional(),
  socialHandle: z.string().min(1).max(80).optional(),
  socialUrl: optionalSafeUrl,
  portraitUrl: optionalSafeUrl,
  cvUrl: optionalSafeUrl,
  aboutBio: z.string().min(1).max(2000).optional(),
  educationLine: z.string().min(1).max(500).optional(),
  seoTitle: z.string().min(1).max(120).optional(),
  seoDescription: z.string().min(1).max(300).optional(),
  ogImageUrl: optionalSafeUrl,
});

export const projectSchema = z.object({
  slug: z.string().min(1).max(160).optional(),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).nullable().optional(),
  category: z.string().max(120).nullable().optional(),
  organization: z.string().max(160).nullable().optional(),
  role: z.string().max(160).nullable().optional(),
  dates: z.string().max(80).nullable().optional(),
  summary: z.string().min(1).max(2000),
  context: z.string().max(5000).nullable().optional(),
  contribution: z.string().max(5000).nullable().optional(),
  strategy: z.string().max(5000).nullable().optional(),
  execution: z.string().max(5000).nullable().optional(),
  outcome: z.string().max(5000).nullable().optional(),
  reflection: z.string().max(5000).nullable().optional(),
  coverImageUrl: optionalSafeUrl,
  externalUrl: optionalSafeUrl,
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
