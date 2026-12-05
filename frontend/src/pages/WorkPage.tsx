import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { Project, SiteSettings } from "../shared/types";
import { track } from "../lib/analytics";
import workHeroVideo from "../assets/videos/work-hero.mp4";
import kebleCover from "../assets/images/keble-cover.jpg";
import kebleCuriosity from "../assets/images/keble-curiosity.jpg";
import sportsCover from "../assets/images/sports-cover.jpg";
import leadershipCover from "../assets/images/leadership-cover.jpg";
import creativeImage from "../assets/images/cap-creative.jpg";
import conferenceImage from "../assets/images/cap-conference.jpg";
import strategyImage from "../assets/images/cap-strategy.jpg";
import hirePhoneMock from "../assets/images/hire-phone-mock.jpg";

const coverBySlug: Record<string, string> = {
  "keble-marketing-push": kebleCuriosity,
  "fanbants-afcon-2024": sportsCover,
  "sossa-nesa-publicity": leadershipCover,
  "roverbs24-5-percent-salah-campaign": creativeImage,
  "mobile-academy-brand-growth": conferenceImage,
};

const fallbackCovers = [
  kebleCover,
  creativeImage,
  strategyImage,
  sportsCover,
  leadershipCover,
];

const curiosityBySlug: Record<string, { hook: string; tease: string }> = {
  "keble-marketing-push": {
    hook: "What happens when brand voice and commercial pressure finally sit in the same room?",
    tease:
      "Open this one if you want the story behind a marketing push that had to feel native — and still move a serious sales target.",
  },
  "roverbs24-5-percent-salah-campaign": {
    hook: "Can a scroll-stopping offer actually turn into apartment enquiries?",
    tease:
      "A one-month Instagram + TikTok experiment in desire, urgency, and premium storytelling. Spoiler: the numbers are inside.",
  },
  "mobile-academy-brand-growth": {
    hook: "How do you make an education startup feel serious — fast?",
    tease:
      "This is the team-led chapter: creative direction, consistency, and building a brand people trust enough to follow.",
  },
  "fanbants-afcon-2024": {
    hook: "What does sports content look like when boring is banned?",
    tease:
      "AFCON energy, fan culture, and formats that refuse to play it safe. Come for the vibe — stay for the craft.",
  },
  "sossa-nesa-publicity": {
    hook: "How do you run publicity when the whole faculty is watching?",
    tease:
      "Student association visibility under pressure — deadlines, ownership, and campaigns that had to actually move people.",
  },
};

function coverFor(project: Project, index: number) {
  return (
    project.coverImageUrl ||
    coverBySlug[project.slug] ||
    fallbackCovers[index % fallbackCovers.length]
  );
}

function shortTitle(title: string) {
  return title.split("—")[0].split("–")[0].trim();
}

function curiosityFor(project: Project) {
  return (
    curiosityBySlug[project.slug] || {
      hook: `What if ${shortTitle(project.title)} is the brief you should open next?`,
      tease:
        project.subtitle ||
        project.summary ||
        "A closer look at the contribution, context, and outcome — waiting inside the case study.",
    }
  );
}

export function WorkPage({
  projects,
  settings,
}: {
  projects: Project[];
  settings: SiteSettings;
}) {
  const ordered = useMemo(
    () => [...projects].sort((a, b) => a.sortOrder - b.sortOrder),
    [projects]
  );

  const [activeIndex, setActiveIndex] = useState(0);

  const active = ordered[activeIndex] ?? ordered[0];
  const activeCuriosity = active ? curiosityFor(active) : null;

  return (
    <div className="relative bg-neutral-200 pb-28">
      <div className="container space-y-16 py-6 tablet:space-y-24 tablet:px-10 tablet:py-8 laptop:px-20">
        {/* Split hero: aesthetic text card + bouncing video card */}
        <section
          aria-label="Work introduction"
          className="grid items-stretch gap-5 laptop:grid-cols-[1.15fr_auto]"
        >
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", bounce: 0.35, delay: 0.05 }}
            className="relative flex flex-col justify-center overflow-hidden rounded-[2.2rem] border border-[#E2D2C3] bg-gradient-to-br from-[#F7EFE7] via-neutral-100 to-[#EBD9C8] px-5 py-8 shadow-[0_22px_55px_rgba(91,58,34,0.12)] mobile-lg:px-6 tablet:px-10 tablet:py-12"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-brown/15 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#C4A484]/25 blur-3xl"
            />

            <div className="relative z-10 space-y-4 tablet:space-y-5">
              <p className="text-200 uppercase tracking-[0.16em] text-brown mobile-lg:text-300 mobile-lg:tracking-[0.2em]">
                Behind the feed
              </p>
              <h1 className="max-w-xl break-words font-['Integral_CF',_sans-serif] text-[1.4rem] font-bold leading-[1.18] tracking-tight text-neutral-900 mobile-md:text-[1.55rem] mobile-lg:text-[1.75rem] tablet:text-800 tablet:leading-[1.1] laptop:text-900">
                Curious about the experiences I bring to life?
              </h1>
              <p className="max-w-lg text-400 leading-relaxed text-neutral-600 tablet:text-500">
                Home gives you the highlights. Here you get the rabbit holes —
                the decisions, the pressure, and the “wait… how did that land?”
                moments inside each project.
              </p>
              <a
                href="#open-a-story"
                className="inline-flex w-fit items-center rounded-full bg-neutral-900 px-5 py-2.5 text-400 font-semibold text-neutral-100 transition hover:opacity-90 tablet:px-6 tablet:py-3"
              >
                Pick a story ↓
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 64, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: "spring",
              bounce: 0.55,
              duration: 0.9,
              delay: 0.18,
            }}
            className="mx-auto w-[98.5%] overflow-hidden rounded-[2.2rem] bg-neutral-900 shadow-[0_28px_70px_rgba(0,0,0,0.28)] laptop:mx-0 laptop:w-auto"
          >
            <div className="flex aspect-[9/16] max-h-[min(58vh,560px)] w-full items-stretch justify-center laptop:aspect-auto laptop:h-[min(58vh,560px)]">
              <video
                className="h-full w-full object-cover laptop:w-auto laptop:max-w-full laptop:object-contain"
                src={workHeroVideo}
                autoPlay
                muted
                loop
                playsInline
                controls={false}
                aria-label={`${settings.siteName} in action`}
              />
            </div>
          </motion.div>
        </section>
      </div>

      {/* Curiosity project picker — near-invisible shell; cards lead */}
      <section
        id="open-a-story"
        aria-label="Open a story"
        className="mx-auto mt-16 w-full tablet:mt-24 laptop:w-[95%]"
      >
        <div className="bg-transparent px-0 py-6 tablet:py-10">
          <div className="mx-auto mb-8 w-[98%] max-w-2xl space-y-3 text-center tablet:mb-12 tablet:w-full">
            <h2 className="font-['Integral_CF',_sans-serif] text-700 font-bold leading-tight text-neutral-900 tablet:text-800">
              Which story are you most curious about?
            </h2>
            <p className="text-500 leading-relaxed text-neutral-600">
              Tap a card. Get a tease. Then open the full case if you want the
              receipts.
            </p>
          </div>

          <div className="mx-auto grid w-[98%] gap-8 tablet:w-full tablet:grid-cols-2 tablet:gap-5 tablet:px-6 laptop:grid-cols-3 laptop:gap-4 laptop:px-0">
            {ordered.map((project, i) => {
              const isActive = i === activeIndex;
              const curiosity = curiosityFor(project);
              const remLaptop = ordered.length % 3;
              const remTablet = ordered.length % 2;
              const fillLastLaptop =
                i === ordered.length - 1 && remLaptop !== 0;
              const fillLastTablet =
                i === ordered.length - 1 && remTablet !== 0;
              return (
                <motion.button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    bounce: 0.4,
                    delay: i * 0.05,
                  }}
                  className={`group relative w-full overflow-hidden rounded-[1.85rem] border-[1.5px] border-[#A8C5EB] bg-[#F5F7FA] text-left shadow-[0_10px_28px_rgba(0,0,0,0.08)] transition-all duration-300 ${
                    fillLastTablet ? "tablet:col-span-2" : ""
                  } ${
                    fillLastLaptop
                      ? remLaptop === 1
                        ? "laptop:col-span-3"
                        : "laptop:col-span-2"
                      : "laptop:col-span-1"
                  } ${
                    fillLastLaptop
                      ? "laptop:grid laptop:grid-cols-2 laptop:items-stretch laptop:gap-5 laptop:p-4"
                      : ""
                  } ${
                    isActive
                      ? "border-brown shadow-[0_18px_44px_rgba(139,94,60,0.22)]"
                      : "hover:-translate-y-1 hover:border-[#8FB0DE]"
                  }`}
                >
                  <div
                    className={`relative h-44 overflow-hidden rounded-t-[1.75rem] ${
                      fillLastLaptop
                        ? "laptop:h-full laptop:min-h-[220px] laptop:rounded-[1.35rem]"
                        : ""
                    }`}
                  >
                    <img
                      src={coverFor(project, i)}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/75 via-neutral-900/20 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-neutral-100/95 px-3 py-1 text-200 font-semibold uppercase tracking-wide text-neutral-900">
                      {project.category?.split("&")[0].trim() || "Project"}
                    </span>
                    <span className="absolute bottom-4 left-4 right-4 font-['Integral_CF',_sans-serif] text-600 font-bold text-neutral-100">
                      {shortTitle(project.title)}
                    </span>
                  </div>
                  <div
                    className={`space-y-2 px-5 py-5 tablet:px-6 ${
                      fillLastLaptop
                        ? "laptop:flex laptop:flex-col laptop:justify-center laptop:px-2 laptop:py-3 laptop:pr-3"
                        : ""
                    }`}
                  >
                    <p className="text-400 font-semibold leading-snug text-neutral-900">
                      {curiosity.hook}
                    </p>
                    <p className="text-300 text-neutral-900/80">
                      {isActive ? "Selected — peek below ↓" : "Tap to peek"}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active tease */}
      {active && activeCuriosity && (
        <section
          aria-label="Story tease"
          className="mx-auto mt-8 w-[98%] overflow-hidden rounded-[2.4rem] border border-neutral-400 bg-neutral-100 tablet:mt-12 tablet:w-[calc(100%-5rem)] laptop:w-[calc(100%-10rem)] laptop:max-w-[1280px]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: "spring", bounce: 0.35 }}
              className="grid laptop:grid-cols-[0.95fr_1.05fr]"
            >
              <div className="relative min-h-[320px] overflow-hidden bg-neutral-900 tablet:min-h-[380px]">
                <img
                  src={hirePhoneMock}
                  alt="Hire Debbie right away"
                  className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/55 via-transparent to-transparent laptop:bg-gradient-to-r laptop:from-neutral-900/40 laptop:via-transparent" />
                <div className="absolute bottom-5 left-5 right-5 space-y-1">
                  <p className="text-300 uppercase tracking-wide text-brown">
                    {active.organization} · {active.dates}
                  </p>
                  <h3 className="font-['Integral_CF',_sans-serif] text-700 font-bold text-neutral-100">
                    {active.title}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-5 px-6 py-10 tablet:px-10 tablet:py-14">
                <p className="text-300 font-semibold uppercase tracking-[0.16em] text-brown">
                  A little curiosity first
                </p>
                <h2 className="pt-1 font-['Integral_CF',_sans-serif] text-700 font-bold leading-tight text-neutral-900">
                  {activeCuriosity.hook}
                </h2>
                <p className="text-500 leading-relaxed text-neutral-600">
                  {activeCuriosity.tease}
                </p>
                <p className="text-400 leading-relaxed text-neutral-600">
                  Role:{" "}
                  <span className="font-semibold text-neutral-900">
                    {active.role}
                  </span>
                  . The full case study unpacks contribution, strategy,
                  execution, and what actually landed — without the homepage
                  highlight reel.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to={`/work/${active.slug}`}
                    onClick={() =>
                      track({
                        eventType: "project_open",
                        meta: { slug: active.slug },
                      })
                    }
                    className="inline-flex items-center rounded-full bg-neutral-900 px-6 py-3 text-400 font-semibold text-neutral-100 transition hover:opacity-90"
                  >
                    Open the full story →
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((i) => (i + 1) % ordered.length)
                    }
                    className="inline-flex items-center rounded-full border border-neutral-400 bg-neutral-200 px-6 py-3 text-400 font-semibold text-neutral-900 transition hover:bg-neutral-300"
                  >
                    Surprise me with another
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      )}

      {/* Floating dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-full bg-neutral-900 px-3 py-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] tablet:gap-4 tablet:px-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#171717] text-brown">
            ?
          </span>
          <p className="min-w-0 flex-1 truncate text-300 text-neutral-300 tablet:text-400">
            Got a brief that needs this energy?
          </p>
          <Link
            to="/contact"
            onClick={() =>
              track({ eventType: "cta_click", meta: { cta: "work_dock" } })
            }
            className="shrink-0 rounded-full bg-brown px-4 py-2.5 text-300 font-semibold text-neutral-900 transition hover:opacity-90"
          >
            Let&apos;s talk
          </Link>
        </div>
      </div>
    </div>
  );
}
