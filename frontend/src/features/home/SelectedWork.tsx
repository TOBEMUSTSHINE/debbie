import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "../../shared/ui/index";
import type { Project } from "../../shared/types";
import { track } from "../../lib/analytics";
import kebleCover from "../../assets/images/keble-cover.jpg";
import debbiePortrait from "../../assets/images/debbie-portrait.jpg";
import sportsCover from "../../assets/images/sports-cover.jpg";
import leadershipCover from "../../assets/images/leadership-cover.jpg";

const coverBySlug: Record<string, string> = {
  "keble-marketing-push": kebleCover,
  "fanbants-afcon-2024": sportsCover,
  "sossa-nesa-publicity": leadershipCover,
};

function shortTitle(title: string) {
  return title.split("—")[0].split("–")[0].trim();
}

function projectCode(project: Project, index: number) {
  const prefix = (project.organization || project.title)
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 2)
    .toUpperCase();
  return `${prefix}${String(2500 + index).slice(-3)}`;
}

function coverFor(project: Project) {
  return project.coverImageUrl || coverBySlug[project.slug] || null;
}

function categoryKey(project: Project) {
  const raw = `${project.category || ""} ${project.title}`.toLowerCase();
  if (raw.includes("sport") || raw.includes("fanbants") || raw.includes("afcon"))
    return "sports";
  if (raw.includes("social") || raw.includes("roverbs") || raw.includes("campaign"))
    return "social";
  if (raw.includes("leader") || raw.includes("pr") || raw.includes("sossa"))
    return "leadership";
  if (raw.includes("brand") || raw.includes("keble") || raw.includes("content"))
    return "brand";
  return "brand";
}

function CategoryArt({
  kind,
  socialVariant = "instagram",
}: {
  kind: string;
  socialVariant?: "instagram" | "tiktok";
}) {
  if (kind === "sports") {
    return (
      <div className="h-full w-full overflow-hidden bg-neutral-200">
        <img
          src={sportsCover}
          alt=""
          className="h-full w-full object-cover object-center"
        />
      </div>
    );
  }

  if (kind === "leadership") {
    return (
      <div className="h-full w-full overflow-hidden bg-neutral-200">
        <img
          src={leadershipCover}
          alt=""
          className="h-full w-full object-cover object-[center_20%]"
        />
      </div>
    );
  }

  const arts: Record<string, { bg: string; node: ReactNode }> = {
    social: {
      bg: "from-[#FFE8D6] to-[#F3C9A8]",
      node:
        socialVariant === "instagram" ? (
          <svg width="60" height="60" viewBox="0 0 64 64" fill="none" aria-hidden>
            <rect x="14" y="10" width="36" height="36" rx="10" fill="#C13584" />
            <circle cx="32" cy="28" r="9" stroke="#fff" strokeWidth="2.6" />
            <circle cx="43" cy="17" r="2.2" fill="#fff" />
            <path
              d="M20 52c4-2.2 8-3.2 12-3.2s8 .9 12 3.2"
              stroke="#8B5E3C"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="60" height="60" viewBox="0 0 64 64" fill="none" aria-hidden>
            <rect x="18" y="10" width="28" height="38" rx="8" fill="#111111" />
            <path
              d="M31 17v15.5c0 2.3 1.9 4.2 4.2 4.2 2.2 0 4.1-1.9 4.1-4.2 0-2.2-1.8-4-4-4-1.4 0-2.6.5-4.3 1.5V21c1.4-.1 4.1-1 8.9-2.8"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M19 52c4-2.2 8.2-3.2 13-3.2 4.7 0 8.8.9 13 3.2"
              stroke="#8B5E3C"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        ),
    },
    brand: {
      bg: "from-[#E8E0F0] to-[#D4C8E8]",
      node: (
        <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden>
          <path d="M18 44 32 12l14 32H18Z" fill="#8B5E3C" />
          <path d="M24 44h16l-8-18-8 18Z" fill="#F5E6D3" />
          <circle cx="46" cy="18" r="10" fill="#2F2A26" />
          <path
            d="M42 18h8M46 14v8"
            stroke="#F5E6D3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="12" y="46" width="28" height="6" rx="3" fill="#C4A484" />
        </svg>
      ),
    },
  };

  const art = arts[kind] || arts.brand;
  return (
    <div
      className={`grid h-full w-full place-items-center bg-gradient-to-br ${art.bg}`}
    >
      {art.node}
    </div>
  );
}

function SportsIconArt() {
  return (
    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#DDF0E4] to-[#B7DCC6]">
      <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden>
        <circle cx="28" cy="30" r="16" fill="#8B5E3C" />
        <path
          d="M28 14c4 4 6 10 6 16s-2 12-6 16c-4-4-6-10-6-16s2-12 6-16Z"
          stroke="#F5E6D3"
          strokeWidth="2"
        />
        <path
          d="M14 30h28M18 22c6 2 14 2 20 0M18 38c6-2 14-2 20 0"
          stroke="#F5E6D3"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function ProjectDetailBody({
  project,
  index,
  featured,
  onSelectIndex,
  showScrollHint = true,
}: {
  project: Project;
  index: number;
  featured: Project[];
  onSelectIndex: (i: number) => void;
  showScrollHint?: boolean;
}) {
  const kind = categoryKey(project);
  const cover = coverFor(project);

  return (
    <>
      <div className="relative mx-5 mt-4 overflow-hidden rounded-3xl bg-neutral-200">
        <div className="relative h-[185px]">
          {cover ? (
            <img
              src={cover}
              alt={project.title}
              className="h-full w-full object-cover object-[center_20%]"
            />
          ) : (
            <CategoryArt kind={kind} socialVariant="instagram" />
          )}
        </div>
        <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#8B5E3C]" />
          <span className="h-px w-16 border-t border-dashed border-[#8B5E3C]/70" />
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#8B5E3C] text-200 font-bold text-neutral-100">
            {index + 1}
          </span>
        </div>
      </div>

      <div className="mt-3 flex justify-center gap-2 px-5">
        {featured.map((item, i) => {
          const itemKind = categoryKey(item);
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.title}
              onClick={() => onSelectIndex(i)}
              className={`h-11 w-11 overflow-hidden rounded-full border-2 transition ${
                i === index
                  ? "border-[#8B5E3C] scale-110"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <CategoryArt
                kind={itemKind}
                socialVariant={i % 2 === 0 ? "instagram" : "tiktok"}
              />
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto space-y-3 px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-700 font-bold leading-tight text-neutral-900">
            {shortTitle(project.title)}
          </h3>
          <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-200 font-semibold text-neutral-600">
            {projectCode(project, index)}
          </span>
        </div>

        <p className="text-800 font-bold leading-none text-neutral-900">
          {project.category?.split("&")[0].trim() || "Featured"}
        </p>

        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-neutral-200/80 p-3">
          <div>
            <p className="text-[0.68rem] uppercase tracking-wide text-neutral-500">
              Role
            </p>
            <p className="mt-1 text-400 font-semibold leading-snug text-neutral-900 line-clamp-2">
              {project.role?.split("&")[0].trim() || "Strategist"}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] uppercase tracking-wide text-neutral-500">
              Dates
            </p>
            <p className="mt-1 text-400 font-semibold leading-snug text-neutral-900 line-clamp-2">
              {project.dates || "—"}
            </p>
          </div>
          <div>
            <p className="text-[0.68rem] uppercase tracking-wide text-neutral-500">
              Org
            </p>
            <p className="mt-1 text-400 font-semibold leading-snug text-neutral-900 line-clamp-2">
              {project.organization || "—"}
            </p>
          </div>
        </div>

        <p className="line-clamp-2 text-500 leading-relaxed text-neutral-700">
          {project.summary}
        </p>

        <Link
          to={`/work/${project.slug}`}
          onClick={() =>
            track({
              eventType: "project_open",
              meta: { slug: project.slug },
            })
          }
          className="flex w-full items-center justify-center rounded-2xl bg-[#8B5E3C] py-3.5 text-500 font-semibold text-neutral-100 shadow-[0_12px_28px_rgba(139,94,60,0.35)] transition hover:bg-[#7a5234]"
        >
          Read case study
        </Link>

        {showScrollHint && (
          <div className="pointer-events-none sticky bottom-0 z-20 -mx-5 mt-2 flex justify-center bg-gradient-to-t from-neutral-100 via-neutral-100/90 to-transparent py-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-200/90 px-2.5 py-1 text-[0.65rem] font-semibold text-neutral-600">
              More
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <path
                  d="M6 10l6 6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        )}
      </div>
    </>
  );
}

function ProjectDetailHeader({
  title,
  onPrev,
  onClose,
}: {
  title: string;
  onPrev?: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-5 pt-4">
      {onPrev ? (
        <button
          type="button"
          aria-label="Previous project"
          onClick={onPrev}
          className="grid h-9 w-9 place-items-center rounded-full bg-neutral-200 text-neutral-900"
        >
          ←
        </button>
      ) : (
        <span className="h-9 w-9" />
      )}
      <p className="text-400 font-semibold text-neutral-700">{title}</p>
      {onClose ? (
        <button
          type="button"
          aria-label="Close project details"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-full bg-neutral-200 text-neutral-900"
        >
          ✕
        </button>
      ) : (
        <button
          type="button"
          aria-label="Project options"
          className="grid h-9 w-9 place-items-center rounded-full bg-neutral-200 text-neutral-700"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect
              x="4"
              y="5"
              width="16"
              height="14"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M8 3v4M16 3v4M4 10h16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

export function SelectedWork({ projects }: { projects: Project[] }) {
  const featured = useMemo(
    () => projects.filter((p) => p.featured).slice(0, 5),
    [projects]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const active = featured[activeIndex] ?? featured[0];
  const accordionProjects = featured.slice(0, 5);

  useEffect(() => {
    if (!mobileModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileModalOpen]);

  if (!active) return null;

  const prevAccordion = () =>
    setActiveIndex((i) => (i - 1 + accordionProjects.length) % accordionProjects.length);
  const nextAccordion = () =>
    setActiveIndex((i) => (i + 1) % accordionProjects.length);

  const selectProject = (i: number) => {
    setActiveIndex(i);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setMobileModalOpen(true);
    }
  };

  return (
    <section
      aria-label="Selected work"
      className="relative overflow-x-hidden bg-[#F3F4F6]"
      id="work-preview"
    >
      <div className="container relative tablet:px-10 laptop:px-20 py-14 laptop:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <SectionHeading>Selected work</SectionHeading>
            <p className="text-neutral-600 leading-relaxed">
              Tap a project card to open the brief.
            </p>
          </div>
          <Link
            to="/work"
            className="rounded-full bg-neutral-900 px-6 py-3 text-400 font-semibold text-neutral-100 transition hover:bg-neutral-900/90"
          >
            View all work
          </Link>
        </div>

        <div className="grid items-start gap-8 laptop:grid-cols-[1.15fr_0.85fr] laptop:gap-6">
          {/* Stage: central portrait + in-image accordion cards */}
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[560px] overflow-visible laptop:h-[520px] laptop:aspect-auto">
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-neutral-300 shadow-[0_30px_60px_rgba(0,0,0,0.18)]">
              <img
                src={kebleCover}
                alt="Debbie Akomolafe"
                className="h-full w-full object-cover object-[center_18%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

              {/* Bottom accordion controls inside image */}
              <div className="absolute inset-x-3 bottom-3 z-20">
                <div className="flex h-[144px] items-end gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous project in slider"
                    onClick={prevAccordion}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-neutral-100/95 text-neutral-900 shadow"
                  >
                    ←
                  </button>
                  {accordionProjects.map((project, i) => {
                    const kind = categoryKey(project);
                    const isActive = project.id === active.id;
                    const useSportsIcon = kind === "sports";
                    return (
                      <motion.button
                        key={project.id}
                        type="button"
                        aria-label={`Select ${project.title}`}
                        onClick={() => selectProject(i)}
                        initial={false}
                        animate={{
                          flex: isActive ? 2.6 : 0.58,
                        }}
                        transition={{ type: "spring", stiffness: 330, damping: 28 }}
                        className={`relative h-full overflow-hidden rounded-[1.7rem] border border-neutral-100/80 bg-neutral-100/90 shadow-[0_8px_24px_rgba(0,0,0,0.18)] ${
                          isActive ? "" : "opacity-90 hover:opacity-100"
                        }`}
                      >
                        <div className="relative h-full w-full">
                          {isActive && (
                            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                          )}
                          <div className="h-[calc(100%-2rem)]">
                            {useSportsIcon ? (
                              <SportsIconArt />
                            ) : (
                              <CategoryArt
                                kind={kind}
                                socialVariant={i % 2 === 0 ? "instagram" : "tiktok"}
                              />
                            )}
                          </div>

                          <div
                            className={`absolute bottom-0 left-0 right-0 z-20 h-10 px-2.5 ${
                              isActive ? "bg-[#F5E6D3]/95" : "bg-black/55"
                            }`}
                          >
                            {isActive ? (
                              <div className="flex h-full items-center justify-between gap-2">
                                <p className="truncate text-[0.9rem] font-bold text-neutral-900">
                                  {shortTitle(project.title)}
                                </p>
                                <span className="truncate text-[0.8rem] font-semibold text-[#8B5E3C]">
                                  {project.category?.split("&")[0].trim() || "Project"}
                                </span>
                              </div>
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <span className="text-[0.85rem] font-semibold text-neutral-100">
                                  {project.category?.split("&")[0].trim() || "Project"}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2">
                          <span
                            className={`grid place-items-center rounded-full bg-neutral-100 shadow ${
                              isActive ? "h-7 w-7 text-300" : "h-6 w-6 text-200"
                            }`}
                          >
                            {isActive ? "●" : "◉"}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                  <button
                    type="button"
                    aria-label="Next project in slider"
                    onClick={nextAccordion}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-neutral-100/95 text-neutral-900 shadow"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>

            <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-neutral-100 bg-neutral-900 shadow-lg">
                <img
                  src={debbiePortrait}
                  alt=""
                  className="h-full w-full object-cover object-top"
                />
              </span>
              <span className="rounded-full bg-neutral-900 px-3 py-1 text-300 font-semibold text-neutral-100">
                2026
              </span>
            </div>
          </div>

          {/* Phone-style detail panel — desktop only */}
          <motion.aside
            layout
            className="relative mx-auto hidden w-full max-w-[380px] self-start flex-col overflow-hidden rounded-[2rem] border border-neutral-400/80 bg-neutral-100 shadow-[0_24px_60px_rgba(0,0,0,0.14)] laptop:flex laptop:h-[520px]"
          >
            <ProjectDetailHeader
              title="Choose your project"
              onPrev={() =>
                setActiveIndex((i) => (i - 1 + featured.length) % featured.length)
              }
            />
            <ProjectDetailBody
              project={active}
              index={activeIndex}
              featured={featured}
              onSelectIndex={setActiveIndex}
            />
          </motion.aside>
        </div>
      </div>

      {/* Mobile project detail modal */}
      <AnimatePresence>
        {mobileModalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center p-3 laptop:hidden tablet:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Close project details"
              className="absolute inset-0 bg-neutral-900/45 backdrop-blur-[2px]"
              onClick={() => setMobileModalOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={shortTitle(active.title)}
              initial={{ opacity: 0, y: 56, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.94 }}
              transition={{ type: "spring", bounce: 0.45, duration: 0.55 }}
              className="relative z-10 flex max-h-[min(88vh,640px)] w-full max-w-[400px] flex-col overflow-hidden rounded-[2rem] border border-neutral-400/80 bg-neutral-100 shadow-[0_28px_70px_rgba(0,0,0,0.28)]"
            >
              <ProjectDetailHeader
                title="Project brief"
                onClose={() => setMobileModalOpen(false)}
              />
              <ProjectDetailBody
                project={active}
                index={activeIndex}
                featured={featured}
                onSelectIndex={setActiveIndex}
                showScrollHint={false}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
