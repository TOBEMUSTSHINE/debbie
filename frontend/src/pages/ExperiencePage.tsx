import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { ExperienceItem, SiteSettings } from "../shared/types";
import { track } from "../lib/analytics";
import experienceHeroVideo from "../assets/videos/experience-hero.mp4";
import kebleCover from "../assets/images/keble-cover.jpg";
import sportsCover from "../assets/images/sports-cover.jpg";
import leadershipCover from "../assets/images/leadership-cover.jpg";
import creativeImage from "../assets/images/cap-creative.jpg";
import strategyImage from "../assets/images/cap-strategy.jpg";
import conferenceImage from "../assets/images/cap-conference.jpg";
import executiveImage from "../assets/images/cap-executive.jpg";

const coverByOrg: Record<string, string> = {
  Keble: kebleCover,
  Fanbants: sportsCover,
  "Mobile Academy": leadershipCover,
  Roverbs24: creativeImage,
  "Dimplat Tech": strategyImage,
  Rhiike: conferenceImage,
};

const fallbackCovers = [
  kebleCover,
  creativeImage,
  leadershipCover,
  sportsCover,
  strategyImage,
  executiveImage,
];

function coverFor(item: ExperienceItem, index: number) {
  return coverByOrg[item.organization] || fallbackCovers[index % fallbackCovers.length];
}

function formatRange(item: ExperienceItem) {
  return `${item.startDate}${item.endDate ? ` – ${item.endDate}` : " – Present"}`;
}

function isCurrent(item: ExperienceItem) {
  return !item.endDate;
}

export function ExperiencePage({
  items,
  settings,
}: {
  items: ExperienceItem[];
  settings?: SiteSettings;
}) {
  const ordered = useMemo(
    () => [...items].sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const types = ordered
      .map((item) => item.employmentType)
      .filter((t): t is string => Boolean(t));
    const unique = Array.from(new Set(types));
    return ["All", ...unique, "Current"];
  }, [ordered]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ordered.filter((item) => {
      const haystack = [
        item.title,
        item.organization,
        item.summary,
        item.highlights,
        item.employmentType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesQuery = q ? haystack.includes(q) : true;
      const matchesTag =
        !activeTag || activeTag === "All"
          ? true
          : activeTag === "Current"
            ? isCurrent(item)
            : item.employmentType === activeTag;

      return matchesQuery && matchesTag;
    });
  }, [ordered, query, activeTag]);

  const orgs = useMemo(
    () =>
      Array.from(
        new Set(ordered.map((item) => item.organization).filter(Boolean))
      ),
    [ordered]
  );

  const featured = filtered.slice(0, 3);
  const gallery = filtered.slice(0, 6);

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    track({
      eventType: "cta_click",
      meta: { cta: "experience_search", query, tag: activeTag },
    });
  };

  return (
    <div className="relative overflow-hidden bg-neutral-100">
      {/* ── Hero ── */}
      <section
        aria-label="Experience intro"
        className="relative overflow-hidden bg-[#F3F4F6]"
      >
        <div className="absolute inset-0">
          <video
            className="h-full w-full scale-[1.02] object-cover"
            src={experienceHeroVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/35" />
          <div
            aria-hidden
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(135deg, transparent 42%, rgba(255,255,255,0.04) 42%, rgba(255,255,255,0.04) 58%, transparent 58%), linear-gradient(225deg, transparent 55%, rgba(255,255,255,0.03) 55%, rgba(255,255,255,0.03) 72%, transparent 72%)",
            }}
          />
        </div>

        <div className="container relative tablet:px-10 laptop:px-20 pb-14 pt-10 laptop:pb-20 laptop:pt-14">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.9 }}
            className="relative z-10 max-w-xl space-y-6"
          >
            <div className="space-y-4">
              <p className="text-400 font-medium text-neutral-100/75">
                Roles · organisations · outcomes
                {settings?.location ? (
                  <>
                    <span className="mx-2 text-neutral-100/40">·</span>
                    {settings.location}
                  </>
                ) : null}
              </p>
              <h1 className="font-['Integral_CF',_sans-serif] text-[1.85rem] font-bold leading-[1.15] tracking-tight text-neutral-100 mobile-lg:text-[2.25rem] laptop:text-[2.6rem]">
                Where the{" "}
                <span className="relative inline-block">
                  work
                  <span
                    aria-hidden
                    className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#8B5E3C]"
                  />
                </span>{" "}
                has lived
              </h1>
              <p className="max-w-md text-500 leading-relaxed text-neutral-100/80">
                A clear look at Debbie&apos;s roles across brand, social, content
                and leadership — from brief to delivery.
              </p>
            </div>

            <form
              onSubmit={onSearch}
              className="flex w-full max-w-lg items-center gap-2 rounded-full border border-neutral-100/20 bg-neutral-100/95 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.25)] backdrop-blur-md"
            >
              <span
                className="grid h-9 w-9 shrink-0 place-items-center text-neutral-500"
                aria-hidden
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="11"
                    cy="11"
                    r="6.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M16.5 16.5 20 20"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <label className="sr-only" htmlFor="experience-search">
                Search experience
              </label>
              <input
                id="experience-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search roles, brands, highlights…"
                className="min-w-0 flex-1 bg-transparent text-400 text-neutral-900 outline-none placeholder:text-neutral-500"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="shrink-0 rounded-full bg-neutral-900 px-5 py-2.5 text-400 font-semibold text-neutral-100"
              >
                Search
              </motion.button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag) => {
                const selected =
                  tag === "All"
                    ? !activeTag || activeTag === "All"
                    : activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setActiveTag(tag === "All" ? null : selected ? null : tag)
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-300 font-medium transition ${
                      selected
                        ? "border-[#8B5E3C] bg-[#8B5E3C] text-neutral-100"
                        : "border-neutral-100/35 bg-neutral-100/10 text-neutral-100/85 hover:border-neutral-100/70 hover:bg-neutral-100/20"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Org strip ── */}
      <section
        aria-label="Organisations"
        className="border-y border-neutral-400/70 bg-[#F7F8FA]"
      >
        <div className="container tablet:px-10 laptop:px-20 py-8">
          <p className="mb-5 text-center text-300 font-medium uppercase tracking-[0.14em] text-neutral-500">
            Organisations on the path
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {orgs.map((org, i) => (
              <motion.button
                key={org}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  setQuery(org);
                  setActiveTag(null);
                }}
                className="font-['Integral_CF',_sans-serif] text-500 font-bold tracking-tight text-neutral-900/30 transition hover:text-neutral-900/70"
              >
                {org}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured role cards ── */}
      <section aria-label="Featured roles" className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-80"
        >
          <div className="absolute left-[-8%] top-[30%] h-[260px] w-[260px] rounded-full bg-[#DDD6FE]/40 blur-[90px]" />
          <div className="absolute right-[-4%] bottom-[8%] h-[240px] w-[300px] rounded-full bg-[#BFDBFE]/35 blur-[90px]" />
        </div>

        <div className="container relative tablet:px-10 laptop:px-20 py-20 space-y-12">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <h2 className="font-['Integral_CF',_sans-serif] text-800 font-bold leading-tight text-neutral-900">
              Let the roles do the talking
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Highlighted chapters — what she owned, where it lived, and what
              moved.
            </p>
          </div>

          {featured.length === 0 ? (
            <p className="text-center text-neutral-600">
              No roles match that search. Try another theme or clear the filters.
            </p>
          ) : (
            <div className="grid gap-5 tablet:grid-cols-3">
              {featured.map((item, i) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    bounce: 0.32,
                    delay: i * 0.08,
                  }}
                  className="group overflow-hidden rounded-[1.6rem] border border-neutral-400/80 bg-neutral-100/85 shadow-[0_16px_40px_rgba(15,23,42,0.06)] backdrop-blur-sm"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
                    <img
                      src={coverFor(item, i)}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                    {item.employmentType && (
                      <span className="absolute left-3 top-3 rounded-full bg-neutral-100/95 px-3 py-1 text-200 font-semibold text-neutral-900">
                        {item.employmentType}
                      </span>
                    )}
                  </div>
                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-neutral-500">
                          {item.organization}
                        </p>
                        <h3 className="mt-1 text-500 font-bold leading-snug text-neutral-900">
                          {item.title}
                        </h3>
                      </div>
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neutral-400 text-neutral-700 transition group-hover:border-neutral-900 group-hover:bg-neutral-900 group-hover:text-neutral-100"
                        aria-hidden
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M5 12h14M13 6l6 6-6 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                    <p className="text-300 font-medium text-neutral-500">
                      {formatRange(item)}
                    </p>
                    <p className="line-clamp-3 text-400 leading-relaxed text-neutral-600">
                      {item.summary}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Full gallery ── */}
      <section aria-label="All experience" className="relative overflow-hidden bg-neutral-100">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute right-[8%] top-0 h-[280px] w-[280px] rounded-full bg-[#C4B5FD]/25 blur-[100px]" />
        </div>

        <div className="container relative tablet:px-10 laptop:px-20 py-20 space-y-12">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <h2 className="font-['Integral_CF',_sans-serif] text-800 font-bold leading-tight text-neutral-900">
              Explore the full timeline
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Every role at a glance — open a card for the summary and highlights.
            </p>
          </div>

          <div className="grid gap-4 mobile-lg:grid-cols-2 laptop:grid-cols-3">
            {gallery.map((item, i) => (
              <motion.article
                key={`gallery-${item.id}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", bounce: 0.3, delay: i * 0.06 }}
                className="group overflow-hidden rounded-[1.5rem] border border-neutral-400/70 bg-neutral-100 shadow-[0_14px_36px_rgba(15,23,42,0.08)]"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-neutral-200">
                  <img
                    src={coverFor(item, i + 2)}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 space-y-2 p-5 text-neutral-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-neutral-100/20 px-2.5 py-1 text-[0.65rem] font-semibold backdrop-blur-sm">
                        {formatRange(item)}
                      </span>
                      {item.employmentType && (
                        <span className="rounded-full bg-neutral-100/20 px-2.5 py-1 text-[0.65rem] font-semibold backdrop-blur-sm">
                          {item.employmentType}
                        </span>
                      )}
                    </div>
                    <h3 className="text-500 font-bold leading-snug">{item.title}</h3>
                    <p className="text-300 text-neutral-100/85">{item.organization}</p>
                    <p className="line-clamp-3 text-300 leading-relaxed text-neutral-100/80">
                      {item.summary}
                    </p>
                    {item.highlights && (
                      <p className="line-clamp-2 text-[0.7rem] text-neutral-100/65">
                        {item.highlights}
                      </p>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing CTA ── */}
      <section aria-label="Next step" className="relative overflow-hidden pb-20 pt-4">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-[18%] top-0 h-[240px] w-[240px] rounded-full bg-[#C4B5FD]/35 blur-[90px]" />
          <div className="absolute right-[14%] bottom-0 h-[220px] w-[280px] rounded-full bg-[#93C5FD]/30 blur-[90px]" />
        </div>
        <div className="container relative tablet:px-10 laptop:px-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", bounce: 0.32 }}
            className="mx-auto max-w-3xl rounded-[2rem] border border-neutral-400/70 bg-neutral-100/85 px-6 py-12 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-md tablet:px-10"
          >
            <h2 className="font-['Integral_CF',_sans-serif] text-700 font-bold leading-tight text-neutral-900 tablet:text-800">
              Want this kind of ownership on your team?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-500 leading-relaxed text-neutral-600">
              From content strategy to campaign delivery — let&apos;s talk about the
              next chapter.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/contact">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full bg-neutral-900 px-7 py-3.5 text-400 font-semibold text-neutral-100"
                  onClick={() =>
                    track({
                      eventType: "cta_click",
                      meta: { cta: "experience_contact" },
                    })
                  }
                >
                  {settings?.secondaryCtaLabel || "Let's talk"}
                </motion.button>
              </Link>
              <Link
                to="/work"
                className="inline-flex items-center rounded-full border border-neutral-900 px-7 py-3.5 text-400 font-semibold text-neutral-900 transition hover:bg-neutral-900 hover:text-neutral-100"
              >
                View selected work
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
