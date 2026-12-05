/* eslint-disable @typescript-eslint/no-explicit-any */

const idOf = (doc: any) => String(doc?._id ?? doc?.id ?? "");

export const mapSettings = (row: any) =>
  row
    ? {
        id: idOf(row),
        siteName: row.siteName,
        professionalTitle: row.professionalTitle,
        location: row.location,
        heroHeadline: row.heroHeadline,
        heroSupporting: row.heroSupporting,
        primaryCtaLabel: row.primaryCtaLabel,
        secondaryCtaLabel: row.secondaryCtaLabel,
        tertiaryCtaLabel: row.tertiaryCtaLabel ?? null,
        closingCtaHeadline: row.closingCtaHeadline,
        closingCtaBody: row.closingCtaBody,
        email: row.email,
        phonePrimary: row.phonePrimary,
        phoneSecondary: row.phoneSecondary ?? null,
        whatsapp: row.whatsapp,
        socialHandle: row.socialHandle,
        socialUrl: row.socialUrl ?? null,
        portraitUrl: row.portraitUrl ?? null,
        cvUrl: row.cvUrl ?? null,
        aboutBio: row.aboutBio,
        educationLine: row.educationLine,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        ogImageUrl: row.ogImageUrl ?? null,
        updatedAt: row.updatedAt
          ? new Date(row.updatedAt).toISOString()
          : undefined,
      }
    : null;

export const mapProof = (row: any) => ({
  id: idOf(row),
  metric: row.metric,
  label: row.label,
  context: row.context,
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapProject = (row: any) => ({
  id: idOf(row),
  slug: row.slug,
  title: row.title,
  subtitle: row.subtitle ?? null,
  category: row.category ?? null,
  organization: row.organization ?? null,
  role: row.role ?? null,
  dates: row.dates ?? null,
  summary: row.summary,
  context: row.context ?? null,
  contribution: row.contribution ?? null,
  strategy: row.strategy ?? null,
  execution: row.execution ?? null,
  outcome: row.outcome ?? null,
  reflection: row.reflection ?? null,
  coverImageUrl: row.coverImageUrl ?? null,
  externalUrl: row.externalUrl ?? null,
  featured: Boolean(row.featured),
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapExperience = (row: any) => ({
  id: idOf(row),
  organization: row.organization,
  title: row.title,
  employmentType: row.employmentType ?? null,
  startDate: row.startDate,
  endDate: row.endDate ?? null,
  summary: row.summary,
  highlights: row.highlights ?? null,
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapLeadership = (row: any) => ({
  id: idOf(row),
  organization: row.organization,
  title: row.title,
  startDate: row.startDate,
  endDate: row.endDate ?? null,
  summary: row.summary,
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapCapability = (row: any) => ({
  id: idOf(row),
  groupName: row.groupName,
  title: row.title,
  description: row.description,
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapNav = (row: any) => ({
  id: idOf(row),
  label: row.label,
  href: row.href,
  sortOrder: row.sortOrder ?? 0,
  status: row.status,
});

export const mapContactMessage = (row: any) => ({
  id: idOf(row),
  name: row.name,
  email: row.email,
  message: row.message,
  read: Boolean(row.read),
  whatsappSent: Boolean(row.whatsappSent),
  createdAt: row.createdAt
    ? new Date(row.createdAt).toISOString()
    : new Date().toISOString(),
});
