export type PublishStatus = "draft" | "published";

export interface SiteSettings {
  id: string;
  siteName: string;
  professionalTitle: string;
  location: string;
  heroHeadline: string;
  heroSupporting: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  tertiaryCtaLabel: string | null;
  closingCtaHeadline: string;
  closingCtaBody: string;
  email: string;
  phonePrimary: string;
  phoneSecondary: string | null;
  whatsapp: string;
  socialHandle: string;
  socialUrl: string | null;
  portraitUrl: string | null;
  cvUrl: string | null;
  aboutBio: string;
  educationLine: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
  updatedAt: string;
}

export interface ProofPoint {
  id: string;
  metric: string;
  label: string;
  context: string;
  sortOrder: number;
  status: PublishStatus;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string | null;
  organization: string | null;
  role: string | null;
  dates: string | null;
  summary: string;
  context: string | null;
  contribution: string | null;
  strategy: string | null;
  execution: string | null;
  outcome: string | null;
  reflection: string | null;
  coverImageUrl: string | null;
  externalUrl: string | null;
  featured: boolean;
  sortOrder: number;
  status: PublishStatus;
  media?: ProjectMedia[];
}

export interface ProjectMedia {
  id: string;
  projectId: string;
  url: string;
  alt: string | null;
  kind: "image" | "video" | "link";
  sortOrder: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  title: string;
  employmentType: string | null;
  startDate: string;
  endDate: string | null;
  summary: string;
  highlights: string | null;
  sortOrder: number;
  status: PublishStatus;
}

export interface LeadershipItem {
  id: string;
  organization: string;
  title: string;
  startDate: string;
  endDate: string | null;
  summary: string;
  sortOrder: number;
  status: PublishStatus;
}

export interface Capability {
  id: string;
  groupName: string;
  title: string;
  description: string;
  sortOrder: number;
  status: PublishStatus;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  sortOrder: number;
  status: PublishStatus;
}

export interface PortfolioPayload {
  settings: SiteSettings;
  proofPoints: ProofPoint[];
  projects: Project[];
  experience: ExperienceItem[];
  leadership: LeadershipItem[];
  capabilities: Capability[];
  navigation: NavItem[];
}

export interface AnalyticsEventInput {
  eventType:
    | "page_view"
    | "cta_click"
    | "project_open"
    | "video_play"
    | "cv_download"
    | "contact_click";
  path?: string;
  referrer?: string;
  meta?: Record<string, unknown>;
  visitorId?: string;
}

export interface AnalyticsSummary {
  totalPageViews: number;
  uniqueVisitors: number;
  ctaClicks: number;
  projectOpens: number;
  cvDownloads: number;
  topPages: { path: string; count: number }[];
  topProjects: { slug: string; count: number }[];
  recentEvents: {
    id: string;
    eventType: string;
    path: string | null;
    createdAt: string;
  }[];
  viewsByDay: { date: string; count: number }[];
}

export interface AuthUser {
  id: string;
  email: string;
  role: "admin";
  name?: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
}

export interface ApiError {
  error: string;
  details?: unknown;
}
