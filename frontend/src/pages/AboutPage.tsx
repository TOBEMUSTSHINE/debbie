import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type {
  LeadershipItem,
  ProofPoint,
  SiteSettings,
} from "../shared/types";
import { track } from "../lib/analytics";
import aboutHero from "../assets/images/about-hero.jpg";
import aboutStrategy from "../assets/images/about-strategy.jpg";
import aboutExecutive from "../assets/images/about-executive.jpg";
import leadershipCover from "../assets/images/leadership-cover.jpg";
import conferenceImage from "../assets/images/cap-conference.jpg";
import creativeImage from "../assets/images/cap-creative.jpg";
import sportsCover from "../assets/images/sports-cover.jpg";
import portraitFallback from "../assets/images/debbie-portrait.jpg";

export function AboutPage({
  settings,
  leadership,
  proofPoints = [],
}: {
  settings: SiteSettings;
  leadership: LeadershipItem[];
  proofPoints?: ProofPoint[];
}) {
  const portraitSrc = settings.portraitUrl || aboutHero || portraitFallback;

  const bio = useMemo(() => {
    const sentences = settings.aboutBio
      .split(/(?<=\.)\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      intro: sentences.slice(0, 2).join(" "),
      more: sentences.slice(2).join(" "),
    };
  }, [settings.aboutBio]);

  const metrics = useMemo(() => {
    const fromProof = proofPoints.slice(0, 3).map((p, i) => ({
      id: p.id,
      index: String(i + 1).padStart(2, "0"),
      value: p.metric,
      label: p.label,
    }));
    return [
      ...fromProof,
      {
        id: "edu",
        index: String(fromProof.length + 1).padStart(2, "0"),
        value: "B.Sc.",
        label: "Economics, UNILAG",
      },
    ].slice(0, 4);
  }, [proofPoints]);

  const orderedLeadership = useMemo(
    () => [...leadership].sort((a, b) => a.sortOrder - b.sortOrder),
    [leadership]
  );
  const [chapterIndex, setChapterIndex] = useState(0);
  const [chapterDir, setChapterDir] = useState(0);
  const activeChapter = orderedLeadership[chapterIndex] ?? orderedLeadership[0];

  const chapterImageFor = (item: LeadershipItem | undefined, index: number) => {
    const title = (item?.title ?? "").toLowerCase();
    const org = (item?.organization ?? "").toLowerCase();
    if (title.includes("pr team")) return leadershipCover;
    if (title.includes("content") || title.includes("media")) return aboutStrategy;
    if (
      title.includes("nesa") ||
      org.includes("nesa") ||
      title.includes("sports") ||
      title.includes("festival")
    ) {
      return sportsCover;
    }
    const fallbacks = [
      leadershipCover,
      aboutStrategy,
      sportsCover,
      aboutHero,
      aboutExecutive,
    ];
    return fallbacks[index % fallbacks.length];
  };

  const turnChapter = (dir: -1 | 1) => {
    if (orderedLeadership.length === 0) return;
    setChapterDir(dir);
    setChapterIndex(
      (i) => (i + dir + orderedLeadership.length) % orderedLeadership.length
    );
  };

  const audiences = [
    {
      title: "Brands",
      image: aboutStrategy,
      body: "Teams that need content with a clear brief and commercial spine.",
    },
    {
      title: "Creators",
      image: creativeImage,
      body: "People who want direction, voice, and execution that lands.",
    },
    {
      title: "Leadership",
      image: leadershipCover,
      body: "Campus and festival teams under real publicity pressure.",
    },
  ];

  return (
    <div className="bg-[#F7F7F8] pb-16 tablet:pb-20">
      {/* ── Hero ── */}
      <section
        aria-label="About hero"
        className="container px-0 tablet:px-10 laptop:px-20 pt-3 tablet:pt-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.28, duration: 0.85 }}
          className="relative mx-auto w-[97%] overflow-hidden rounded-[1.5rem] shadow-[0_24px_60px_rgba(0,0,0,0.12)] tablet:w-full tablet:rounded-[1.75rem]"
        >
          <div className="relative min-h-[360px] mobile-lg:min-h-[400px] tablet:min-h-[480px] laptop:min-h-[520px]">
            <img
              src={portraitSrc}
              alt={settings.siteName}
              className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/15 tablet:bg-gradient-to-r tablet:from-black/70 tablet:via-black/45 tablet:to-black/20" />

            <div className="relative z-10 flex h-full min-h-[360px] w-full min-w-0 flex-col justify-end gap-3.5 p-4 mobile-lg:min-h-[400px] mobile-lg:p-6 tablet:min-h-[480px] tablet:gap-5 tablet:p-10 laptop:min-h-[520px] laptop:max-w-2xl laptop:p-12">
              <Link
                to="/contact"
                onClick={() =>
                  track({
                    eventType: "cta_click",
                    meta: { cta: "about_book_call" },
                  })
                }
                className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-100/40 bg-neutral-100/15 px-4 py-2 text-300 font-semibold text-neutral-100 backdrop-blur-md transition hover:bg-neutral-100/25"
              >
                Book call →
              </Link>
              <p className="max-w-md text-300 leading-relaxed text-neutral-100/90 tablet:text-400">
                Debbie turns creative ideas into content that drives attention
                and action.
              </p>
              <h1 className="grid w-full min-w-0 grid-cols-3 items-baseline gap-1 font-['Integral_CF',_sans-serif] text-[clamp(0.95rem,4.6vw,1.75rem)] font-bold leading-[1.15] tracking-tight text-neutral-100 tablet:block tablet:max-w-xl tablet:text-[2.6rem] laptop:text-[3.1rem]">
                <span className="min-w-0 text-left tablet:mr-2 tablet:inline">
                  Strategy.
                </span>
                <span className="min-w-0 text-center tablet:mr-2 tablet:inline tablet:text-left">
                  Stories.
                </span>
                <span className="min-w-0 text-right tablet:mt-1 tablet:block tablet:text-left">
                  Action.
                </span>
              </h1>
            </div>
          </div>

          {/* Metric bar */}
          <div className="grid grid-cols-2 gap-0 border-t border-neutral-100/15 bg-neutral-900/90 backdrop-blur-md tablet:grid-cols-4">
            {metrics.map((m, i) => (
              <div
                key={m.id}
                className={`px-3.5 py-4 tablet:px-5 tablet:py-5 ${
                  i % 2 === 0 ? "border-r border-neutral-100/10" : ""
                } ${
                  i < 2 ? "border-b border-neutral-100/10 tablet:border-b-0" : ""
                } ${
                  i < metrics.length - 1
                    ? "tablet:border-r tablet:border-neutral-100/10"
                    : ""
                }`}
              >
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-neutral-100/45 tablet:text-[0.65rem]">
                  {m.index}
                </p>
                <p className="mt-1.5 font-['Integral_CF',_sans-serif] text-400 font-bold text-neutral-100 tablet:mt-2 tablet:text-500">
                  {m.value}
                </p>
                <p className="mt-1 text-[0.72rem] leading-snug text-neutral-100/65 tablet:text-300">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Experience & expertise ── */}
      <section
        aria-label="Experience and expertise"
        className="container px-0 tablet:px-10 laptop:px-20 py-12 tablet:py-16 laptop:py-20"
      >
        <div className="mx-auto grid w-[97%] items-start gap-8 tablet:w-full tablet:gap-10 laptop:grid-cols-[0.85fr_1.15fr] laptop:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto w-full max-w-md space-y-3 laptop:max-w-none"
          >
            <div className="overflow-hidden rounded-[1.35rem] bg-neutral-300 shadow-[0_16px_40px_rgba(0,0,0,0.08)] tablet:rounded-[1.5rem]">
              <img
                src={aboutStrategy}
                alt={settings.siteName}
                className="aspect-[4/5] w-full object-cover object-[center_15%] tablet:aspect-[3/4]"
              />
            </div>
            <p className="text-center font-['Integral_CF',_sans-serif] text-500 font-bold tracking-tight text-neutral-900 tablet:text-600">
              {settings.siteName}
            </p>
          </motion.div>

          <div className="relative space-y-5 px-0.5 tablet:space-y-6 tablet:px-0">
            <h2 className="font-['Integral_CF',_sans-serif] text-[1.55rem] font-bold leading-tight text-neutral-900 mobile-lg:text-700 tablet:text-800">
              Debbie&apos;s experience &amp; expertise
            </h2>

            <div className="space-y-4 max-w-xl">
              <p className="text-400 leading-relaxed text-neutral-700 tablet:text-500">
                {bio.intro || settings.aboutBio}
              </p>
              {bio.more && (
                <p className="text-400 leading-relaxed text-neutral-600 tablet:text-500">
                  {bio.more}
                </p>
              )}
              <p className="text-300 leading-relaxed text-neutral-600 tablet:text-400">
                {settings.educationLine}
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-4 pt-1 tablet:gap-5">
              <Link
                to="/experience"
                onClick={() =>
                  track({
                    eventType: "cta_click",
                    meta: { cta: "about_read_story" },
                  })
                }
                className="inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-6 py-3 text-400 font-semibold text-neutral-100 transition hover:bg-neutral-900/90 mobile-lg:w-auto"
              >
                Read my story →
              </Link>

              <div className="ml-auto hidden w-[140px] overflow-hidden rounded-[1.1rem] shadow-[0_12px_28px_rgba(0,0,0,0.1)] tablet:block">
                <img
                  src={aboutExecutive}
                  alt=""
                  className="aspect-square w-full object-cover object-[center_20%] grayscale"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Who this is for ── */}
      <section
        aria-label="Who this is for"
        className="container px-0 tablet:px-10 laptop:px-20 pb-12 tablet:pb-16 laptop:pb-20"
      >
        <div className="mx-auto w-[97%] rounded-[1.5rem] bg-neutral-100 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.06)] mobile-lg:p-5 tablet:w-full tablet:rounded-[1.75rem] tablet:p-10">
          <div className="mx-auto max-w-2xl space-y-2.5 text-center tablet:space-y-3">
            <h2 className="font-['Integral_CF',_sans-serif] text-[1.55rem] font-bold text-neutral-900 tablet:text-700">
              Who this is for
            </h2>
            <p className="text-400 leading-relaxed text-neutral-600 tablet:text-500">
              Brands, teams, and creators who need attention that converts —
              not content for content&apos;s sake.
            </p>
          </div>

          <div className="mt-6 space-y-3.5 tablet:mt-8 tablet:space-y-4">
            <div className="relative overflow-hidden rounded-[1.2rem] tablet:rounded-[1.35rem]">
              <img
                src={conferenceImage}
                alt=""
                className="h-[200px] w-full object-cover object-[center_25%] mobile-lg:h-[220px] tablet:h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 font-['Integral_CF',_sans-serif] text-500 font-bold text-neutral-100 tablet:bottom-5 tablet:left-5 tablet:right-auto tablet:text-700">
                Anyone ready to earn attention.
              </p>
            </div>

            <div className="grid gap-3 tablet:grid-cols-3 tablet:gap-4">
              {audiences.map((item, i) => (
                <motion.article
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="overflow-hidden rounded-[1.15rem] bg-[#F3F4F6] tablet:rounded-[1.2rem]"
                >
                  <img
                    src={item.image}
                    alt=""
                    className="h-[168px] w-full object-cover object-[center_25%] mobile-lg:h-[180px] tablet:h-[160px]"
                  />
                  <div className="space-y-1.5 p-3.5 tablet:p-4">
                    <h3 className="font-semibold text-neutral-900">
                      {item.title}
                    </h3>
                    <p className="text-300 leading-relaxed text-neutral-600">
                      {item.body}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Leadership chapters (Kindle-style reader) ── */}
      {activeChapter && (
        <section
          aria-label="Leadership"
          className="container px-0 tablet:px-10 laptop:px-20"
        >
          <div className="mx-auto mb-5 w-[97%] space-y-2 tablet:mb-6 tablet:w-full">
            <p className="text-300 font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Reader
            </p>
            <h2 className="font-['Integral_CF',_sans-serif] text-[1.55rem] font-bold text-neutral-900 tablet:text-700">
              Leadership chapters
            </h2>
          </div>

          <div className="mx-auto w-[97%] overflow-visible rounded-[1.5rem] bg-[#EDE8E1] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.08)] tablet:w-full tablet:overflow-hidden tablet:rounded-[1.75rem] tablet:p-4">
            <div className="grid gap-2.5 tablet:gap-3 laptop:grid-cols-[220px_1fr]">
              {/* Sidebar — compact on mobile */}
              <aside className="flex min-w-0 flex-col gap-2.5 tablet:gap-3">
                <div className="flex items-center gap-3 rounded-[1.15rem] bg-gradient-to-b from-[#F7F2EA] to-[#E8DFD4] px-4 py-3.5 tablet:flex-col tablet:rounded-[1.35rem] tablet:px-5 tablet:py-6 tablet:text-center">
                  <img
                    src={portraitSrc}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-full object-cover object-top ring-2 ring-neutral-100 tablet:mx-auto tablet:h-16 tablet:w-16"
                  />
                  <div className="min-w-0 flex-1 tablet:mt-3">
                    <p className="text-300 text-neutral-600">Now reading</p>
                    <p className="font-['Integral_CF',_sans-serif] text-400 font-bold text-neutral-900 tablet:text-500">
                      Debbie
                    </p>
                  </div>
                </div>

                <nav
                  aria-label="Chapters"
                  className="min-w-0 rounded-[1.15rem] bg-[#F7F2EA] p-2.5 tablet:flex-1 tablet:rounded-[1.35rem] tablet:p-3"
                >
                  <p className="px-2 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-neutral-500 tablet:px-3">
                    Chapters
                  </p>
                  <ul className="flex gap-1.5 overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] tablet:block tablet:space-y-1 tablet:overflow-visible tablet:pb-0 [&::-webkit-scrollbar]:hidden">
                    {orderedLeadership.map((item, i) => (
                      <li key={item.id} className="shrink-0 tablet:w-full tablet:shrink">
                        <button
                          type="button"
                          onClick={() => {
                            setChapterDir(i > chapterIndex ? 1 : -1);
                            setChapterIndex(i);
                          }}
                          className={`flex max-w-[11.5rem] items-start gap-2 rounded-xl px-3 py-2.5 text-left transition tablet:max-w-none tablet:w-full ${
                            i === chapterIndex
                              ? "bg-neutral-900 text-neutral-100"
                              : "bg-[#EDE6DC]/60 text-neutral-700 hover:bg-[#EDE6DC] tablet:bg-transparent"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0 text-300 font-semibold opacity-70">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="whitespace-normal break-words text-300 font-medium leading-snug tablet:line-clamp-2">
                            {item.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>

              {/* Reader board */}
              <div className="flex min-w-0 flex-col rounded-[1.15rem] bg-[#F7F2EA] tablet:min-h-[480px] tablet:rounded-[1.35rem]">
                <div className="flex items-start gap-2 border-b border-[#E4D9CC] px-4 py-3.5 tablet:items-center tablet:gap-3 tablet:px-7 tablet:py-4">
                  <button
                    type="button"
                    aria-label="Previous chapter"
                    onClick={() => turnChapter(-1)}
                    className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-neutral-700 transition hover:bg-[#EDE6DC] tablet:mt-0"
                  >
                    ←
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-300 leading-snug text-neutral-700 tablet:truncate tablet:text-400">
                      <span className="font-semibold text-neutral-900">
                        Leadership
                      </span>
                      <span className="mx-1.5 text-neutral-400 tablet:mx-2">/</span>
                      <span className="text-neutral-600 break-words">
                        {activeChapter.title}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Next chapter"
                    onClick={() => turnChapter(1)}
                    className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-neutral-700 transition hover:bg-[#EDE6DC] tablet:mt-0 tablet:hidden"
                  >
                    →
                  </button>
                  <p className="hidden shrink-0 font-['Integral_CF',_sans-serif] text-500 font-bold text-neutral-900 tablet:block">
                    {100 + chapterIndex + 1}
                  </p>
                </div>

                <div className="relative min-w-0 flex-1 overflow-visible px-5 py-5 tablet:overflow-hidden tablet:px-8 tablet:py-8">
                  <AnimatePresence mode="wait" custom={chapterDir}>
                    <motion.div
                      key={activeChapter.id}
                      custom={chapterDir}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        type: "spring",
                        bounce: 0.25,
                        duration: 0.45,
                      }}
                      className="grid gap-6 tablet:h-full tablet:grid-cols-2 tablet:gap-10"
                    >
                      <div className="min-w-0 space-y-3.5 tablet:space-y-4">
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-neutral-500">
                          Chapter {String(chapterIndex + 1).padStart(2, "0")}
                        </p>
                        <h3 className="break-words font-['Integral_CF',_sans-serif] text-500 font-bold leading-tight text-neutral-900 tablet:text-600">
                          {activeChapter.title}
                        </h3>
                        <p className="break-words text-300 font-medium text-neutral-800 tablet:text-400">
                          {activeChapter.organization}
                        </p>
                        <p className="text-300 text-neutral-500">
                          {activeChapter.startDate}
                          {activeChapter.endDate
                            ? ` – ${activeChapter.endDate}`
                            : ""}
                        </p>
                        <div className="overflow-hidden rounded-[1rem] bg-[#E8DFD4]">
                          <img
                            src={chapterImageFor(activeChapter, chapterIndex)}
                            alt=""
                            className="aspect-square w-full object-contain object-center tablet:aspect-[4/5] tablet:object-cover tablet:object-[center_20%]"
                          />
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-col justify-between space-y-4 tablet:space-y-5">
                        <p className="break-words text-400 leading-[1.7] text-neutral-700 tablet:text-500 tablet:leading-[1.75]">
                          {activeChapter.summary}
                        </p>
                        <div className="space-y-3 border-t border-[#E4D9CC] pt-4 tablet:pt-5">
                          <p className="text-300 leading-relaxed text-neutral-600 tablet:text-400">
                            This chapter is part of Debbie&apos;s leadership
                            record — publicity, ownership, and teams under
                            pressure.
                          </p>
                          <Link
                            to="/contact"
                            className="inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-5 py-2.5 text-300 font-semibold text-neutral-100 transition hover:bg-neutral-900/90 tablet:w-auto"
                            onClick={() =>
                              track({
                                eventType: "cta_click",
                                meta: { cta: "about_leadership_talk" },
                              })
                            }
                          >
                            Continue this chapter →
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Page strip */}
                <div className="border-t border-[#E4D9CC] px-3 pb-3.5 pt-5 tablet:px-6 tablet:pb-4 tablet:pt-6">
                  <div className="flex items-end justify-start gap-2 overflow-x-auto overscroll-x-contain px-0.5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] tablet:justify-center [&::-webkit-scrollbar]:hidden">
                    {orderedLeadership.map((item, i) => {
                      const active = i === chapterIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`Page ${100 + i + 1}`}
                          aria-current={active}
                          onClick={() => {
                            setChapterDir(i > chapterIndex ? 1 : -1);
                            setChapterIndex(i);
                          }}
                          className={`relative shrink-0 overflow-hidden rounded-lg border transition ${
                            active
                              ? "border-neutral-900 shadow-[0_10px_24px_rgba(0,0,0,0.18)] tablet:-translate-y-2"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={chapterImageFor(item, i)}
                            alt=""
                            className={`object-cover object-center ${
                              active
                                ? "h-14 w-14 tablet:h-16 tablet:w-16"
                                : "h-12 w-12 tablet:h-14 tablet:w-14"
                            }`}
                          />
                          <span
                            className={`absolute inset-x-0 bottom-0 bg-neutral-900/70 py-0.5 text-center text-[0.6rem] font-semibold text-neutral-100 ${
                              active ? "" : "opacity-80"
                            }`}
                          >
                            {100 + i + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-8 flex w-[97%] justify-center tablet:mt-10 tablet:w-full">
            <Link
              to="/contact"
              onClick={() =>
                track({
                  eventType: "cta_click",
                  meta: { cta: "about_closing" },
                })
              }
              className="inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-7 py-3.5 text-400 font-semibold text-neutral-100 transition hover:bg-neutral-900/90 tablet:w-auto"
            >
              {settings.secondaryCtaLabel || "Let's talk"} →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
