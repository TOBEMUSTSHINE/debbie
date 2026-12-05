import mongoose, { Schema, type InferSchemaType } from "mongoose";

const statusField = {
  type: String,
  enum: ["published", "draft"],
  default: "published",
};

const UserSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin"], default: "admin" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const RefreshTokenSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const SiteSettingsSchema = new Schema(
  {
    _id: { type: String, required: true },
    siteName: String,
    professionalTitle: String,
    location: String,
    heroHeadline: String,
    heroSupporting: String,
    primaryCtaLabel: String,
    secondaryCtaLabel: String,
    tertiaryCtaLabel: String,
    closingCtaHeadline: String,
    closingCtaBody: String,
    email: String,
    phonePrimary: String,
    phoneSecondary: String,
    whatsapp: String,
    socialHandle: String,
    socialUrl: String,
    portraitUrl: String,
    cvUrl: String,
    aboutBio: String,
    educationLine: String,
    seoTitle: String,
    seoDescription: String,
    ogImageUrl: String,
  },
  { timestamps: true }
);

const ProofPointSchema = new Schema({
  _id: { type: String, required: true },
  metric: String,
  label: String,
  context: String,
  sortOrder: { type: Number, default: 0 },
  status: statusField,
});

const ProjectMediaSchema = new Schema({
  _id: { type: String, required: true },
  url: String,
  alt: String,
  kind: { type: String, default: "image" },
  sortOrder: { type: Number, default: 0 },
});

const ProjectSchema = new Schema({
  _id: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  title: String,
  subtitle: String,
  category: String,
  organization: String,
  role: String,
  dates: String,
  summary: String,
  context: String,
  contribution: String,
  strategy: String,
  execution: String,
  outcome: String,
  reflection: String,
  coverImageUrl: String,
  externalUrl: String,
  featured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
  status: statusField,
  media: { type: [ProjectMediaSchema], default: [] },
});

const ExperienceSchema = new Schema({
  _id: { type: String, required: true },
  organization: String,
  title: String,
  employmentType: String,
  startDate: String,
  endDate: String,
  summary: String,
  highlights: String,
  sortOrder: { type: Number, default: 0 },
  status: statusField,
});

const LeadershipSchema = new Schema({
  _id: { type: String, required: true },
  organization: String,
  title: String,
  startDate: String,
  endDate: String,
  summary: String,
  sortOrder: { type: Number, default: 0 },
  status: statusField,
});

const CapabilitySchema = new Schema({
  _id: { type: String, required: true },
  groupName: String,
  title: String,
  description: String,
  sortOrder: { type: Number, default: 0 },
  status: statusField,
});

const NavigationSchema = new Schema({
  _id: { type: String, required: true },
  label: String,
  href: String,
  sortOrder: { type: Number, default: 0 },
  status: statusField,
});

const MediaAssetSchema = new Schema(
  {
    _id: { type: String, required: true },
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    url: String,
    key: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const AnalyticsEventSchema = new Schema(
  {
    _id: { type: String, required: true },
    eventType: { type: String, required: true, index: true },
    path: String,
    referrer: String,
    visitorId: String,
    userAgent: String,
    ipHash: String,
    meta: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const AuditLogSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: String,
    action: String,
    entity: String,
    entityId: String,
    meta: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const ContactMessageSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    whatsappSent: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: string };
export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema> & {
  _id: string;
};

export const User = mongoose.models.User || mongoose.model("User", UserSchema);
export const RefreshToken =
  mongoose.models.RefreshToken ||
  mongoose.model("RefreshToken", RefreshTokenSchema);
export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", SiteSettingsSchema);
export const ProofPoint =
  mongoose.models.ProofPoint || mongoose.model("ProofPoint", ProofPointSchema);
export const Project =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);
export const Experience =
  mongoose.models.Experience || mongoose.model("Experience", ExperienceSchema);
export const Leadership =
  mongoose.models.Leadership || mongoose.model("Leadership", LeadershipSchema);
export const Capability =
  mongoose.models.Capability || mongoose.model("Capability", CapabilitySchema);
export const Navigation =
  mongoose.models.Navigation || mongoose.model("Navigation", NavigationSchema);
export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", MediaAssetSchema);
export const AnalyticsEvent =
  mongoose.models.AnalyticsEvent ||
  mongoose.model("AnalyticsEvent", AnalyticsEventSchema);
export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", AuditLogSchema);
export const ContactMessage =
  mongoose.models.ContactMessage ||
  mongoose.model("ContactMessage", ContactMessageSchema);
