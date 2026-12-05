import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { ProofPoint, Project, SiteSettings } from "../../shared/types";
import { track } from "../../lib/analytics";
import portraitFallback from "../../assets/images/debbie-portrait.jpg";

type HeroProps = {
  settings: SiteSettings;
  proofPoints: ProofPoint[];
  projects: Project[];
};

const float = (delay: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring" as const, bounce: 0.35, delay, duration: 0.9 },
});

function Headline({ text }: { text: string }) {
  const highlight = "attention";
  const idx = text.toLowerCase().indexOf(highlight);
  if (idx === -1) {
    return <>{text}</>;
  }
  const before = text.slice(0, idx);
  const word = text.slice(idx, idx + highlight.length);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span className="relative inline-block">
        {word}
        <span
          aria-hidden
          className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#8B5E3C]"
        />
      </span>
      {after}
    </>
  );
}

export function Hero({ settings, proofPoints, projects }: HeroProps) {
  const portraitSrc = settings.portraitUrl || portraitFallback;
  const [primaryProof, secondaryProof] = proofPoints;
  const brands = Array.from(
    new Set(
      projects
        .map((p) => p.organization)
        .filter((org): org is string => Boolean(org))
    )
  ).slice(0, 4);

  return (
    <section
      aria-label="Hero"
      className="relative overflow-hidden bg-[#F3F4F6]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, transparent 42%, rgba(0,0,0,0.035) 42%, rgba(0,0,0,0.035) 58%, transparent 58%), linear-gradient(225deg, transparent 55%, rgba(0,0,0,0.03) 55%, rgba(0,0,0,0.03) 72%, transparent 72%)",
        }}
      />

      <div className="container relative tablet:px-10 laptop:px-20 pb-12 pt-6 laptop:pb-16 laptop:pt-8">
        <div className="grid items-center gap-8 laptop:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] laptop:gap-4">
          {/* Copy column */}
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.95 }}
            className="relative z-10 space-y-6 max-w-xl"
          >
            <div className="space-y-4">
              <p className="text-400 font-medium text-neutral-600">
                {settings.professionalTitle}
                <span className="mx-2 text-neutral-500">·</span>
                {settings.location}
              </p>
              <h1 className="text-[1.75rem] mobile-lg:text-[2rem] laptop:text-[2.25rem] font-bold font-['Integral_CF',_sans-serif] leading-[1.18] tracking-tight text-neutral-900">
                <Headline text={settings.heroHeadline} />
              </h1>
              <p className="text-500 text-neutral-600 leading-relaxed max-w-md">
                {settings.heroSupporting}
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <svg
                aria-hidden
                className="absolute -left-1 -top-9 hidden w-20 text-neutral-900 laptop:block"
                viewBox="0 0 96 48"
                fill="none"
              >
                <path
                  d="M8 6c18 4 28 18 34 34"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M36 34l6 6 8-12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <Link to="/work">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full bg-neutral-900 px-7 py-3.5 text-500 font-semibold text-neutral-100 shadow-[0_12px_30px_rgba(0,0,0,0.18)] transition-colors hover:bg-neutral-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  onClick={() =>
                    track({
                      eventType: "cta_click",
                      meta: { cta: "view_selected_work" },
                    })
                  }
                >
                  {settings.primaryCtaLabel}
                </motion.button>
              </Link>
              <Link to="/contact">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full border-2 border-neutral-900 px-6 py-3 text-500 font-semibold text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  onClick={() =>
                    track({ eventType: "cta_click", meta: { cta: "lets_talk" } })
                  }
                >
                  {settings.secondaryCtaLabel}
                </motion.button>
              </Link>
            </div>

            {brands.length > 0 && (
              <div className="space-y-3 border-t border-neutral-400/80 pt-5">
                <p className="text-400 text-neutral-600 max-w-xs leading-snug">
                  Brands and teams I&apos;ve helped earn attention
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {brands.map((brand) => (
                    <span
                      key={brand}
                      className="text-400 font-bold tracking-tight text-neutral-900/80"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Visual column */}
          <div className="relative mx-auto w-[97.5%] max-w-[480px] laptop:w-full laptop:max-w-none">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.28, delay: 0.15, duration: 1 }}
              className="relative aspect-[4/5] w-full max-h-[min(68vh,560px)] laptop:aspect-auto laptop:h-[min(68vh,560px)]"
            >
              <div className="absolute inset-x-0 laptop:inset-x-[6%] bottom-0 top-[4%] overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#e8eaee] to-[#d7dae0] shadow-[0_30px_60px_rgba(0,0,0,0.12)]">
                <img
                  src={portraitSrc}
                  alt={settings.siteName}
                  className="h-full w-full object-cover object-[center_12%]"
                />
              </div>

              {primaryProof && (
                <motion.div
                  {...float(0.35)}
                  className="absolute right-[2%] top-[6%] z-10 flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.12)]"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#8B5E3C] text-300 font-bold text-neutral-900">
                    ₦
                  </span>
                  <span className="pr-1 text-300 font-semibold text-neutral-900">
                    {primaryProof.metric}
                    <span className="block text-[0.65rem] font-medium text-neutral-600">
                      {primaryProof.label}
                    </span>
                  </span>
                </motion.div>
              )}

              {secondaryProof && (
                <motion.div
                  {...float(0.5)}
                  animate={{
                    opacity: 1,
                    y: [0, -3, 0],
                    scale: 1,
                  }}
                  transition={{
                    opacity: { delay: 0.5, duration: 0.5 },
                    y: { delay: 1.2, duration: 4, repeat: Infinity, ease: "easeInOut" },
                    scale: { delay: 0.5 },
                  }}
                  className="absolute -right-3 top-[48%] z-10 hidden w-[min(100%,180px)] rounded-2xl bg-neutral-100 p-4 shadow-[0_18px_44px_rgba(0,0,0,0.14)] tablet:block"
                >
                  <p className="text-300 font-semibold text-neutral-900">
                    {secondaryProof.metric}
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-snug text-neutral-600">
                    {secondaryProof.label}
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-300">
                    <div className="h-full w-[72%] rounded-full bg-[#8B5E3C]" />
                  </div>
                </motion.div>
              )}

              <motion.div
                {...float(0.45)}
                className="absolute left-0 top-[30%] z-10 hidden items-center gap-2 rounded-full bg-neutral-100 py-2 pl-2 pr-3 shadow-[0_12px_32px_rgba(0,0,0,0.12)] tablet:flex"
              >
                <span className="relative h-8 w-8 overflow-hidden rounded-full bg-neutral-300">
                  <img
                    src={portraitSrc}
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-neutral-100 bg-[#8B5E3C]" />
                </span>
                <span className="text-300 font-semibold text-neutral-900">
                  Open to work
                </span>
              </motion.div>

              <motion.div
                {...float(0.6)}
                animate={{
                  opacity: 1,
                  y: [0, 3, 0],
                  scale: 1,
                }}
                transition={{
                  opacity: { delay: 0.6, duration: 0.5 },
                  y: {
                    delay: 1.4,
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                }}
                className="absolute bottom-[36%] left-0 z-10 hidden items-center gap-3 rounded-2xl bg-neutral-100 py-2.5 pl-2.5 pr-4 shadow-[0_16px_40px_rgba(0,0,0,0.14)] tablet:flex"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-neutral-900 text-neutral-100">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M4 6.5h16v11H4v-11Zm0 0 8 6 8-6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <div>
                  <p className="text-300 font-semibold text-neutral-900">
                    New enquiry
                  </p>
                  <p className="text-[0.65rem] text-neutral-600">
                    {settings.email}
                  </p>
                </div>
              </motion.div>

              <motion.div
                {...float(0.75)}
                className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2"
              >
                <Link
                  to="/contact"
                  onClick={() =>
                    track({
                      eventType: "cta_click",
                      meta: { cta: "hero_calling_chip" },
                    })
                  }
                  className="group relative flex h-16 w-16 items-center justify-center"
                >
                  <span className="absolute inset-0 rounded-full bg-[#8B5E3C]/35 motion-safe:animate-ping" />
                  <span className="absolute inset-1 rounded-full bg-[#8B5E3C]/20" />
                  <span className="relative grid h-12 w-12 place-items-center rounded-full bg-neutral-900 text-neutral-100 shadow-lg transition-transform group-hover:scale-105">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="M6.6 10.8a15.05 15.05 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.37 2.28.57 3.5.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.07 21 3 13.93 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.22.2 2.4.57 3.5a1 1 0 0 1-.25 1l-2.22 2.3Z" />
                    </svg>
                  </span>
                  <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[110%] whitespace-nowrap rounded-full bg-[#8B5E3C] px-2.5 py-1 text-[0.65rem] font-bold text-neutral-100 shadow">
                    {settings.secondaryCtaLabel}
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
