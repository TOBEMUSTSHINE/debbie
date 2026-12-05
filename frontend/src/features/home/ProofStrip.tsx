import { useCallback, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { SectionHeading } from "../../shared/ui/index";
import type { ProofPoint } from "../../shared/types";

const closingCard: ProofPoint = {
  id: "proof-closing",
  metric: "Still doubting?",
  label: "There's more",
  context:
    "The result speaks for itself, but if you are in doubt, keep scrolling.",
  sortOrder: 999,
  status: "published",
};

const cardIcons = [
  <svg key="chart" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M4 19V5M4 19h16M8 15v-3M12 15V8M16 15v-5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>,
  <svg key="views" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <circle cx="12" cy="12" r="2.4" fill="currentColor" />
  </svg>,
  <svg key="lead" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <circle cx="9" cy="8" r="2.4" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="16" cy="9" r="2" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M4.5 18c.4-2.4 2.2-4 4.5-4s4.1 1.6 4.5 4M14 18c.3-1.8 1.6-3 3.3-3 1.4 0 2.5.8 3 2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>,
  <svg key="scroll" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M12 4v12M12 16l-4-4M12 16l4-4M5 20h14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>,
];

const bounceIn = {
  type: "spring" as const,
  stiffness: 380,
  damping: 18,
  mass: 0.85,
};

function ArrowButton({
  direction,
  onClick,
  label,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 500, damping: 18 }}
      className="grid h-12 w-12 place-items-center rounded-full border border-neutral-400/90 bg-neutral-100 text-neutral-900 shadow-[0_10px_28px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#8B5E3C] hover:text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className={direction === "prev" ? "" : "rotate-180"}
      >
        <path
          d="M14.5 6 8.5 12l6 6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.button>
  );
}

export function ProofStrip({ points }: { points: ProofPoint[] }) {
  const items = useMemo(
    () => [...points.slice(0, 3), closingCard],
    [points]
  );
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(0);

  const go = useCallback(
    (dir: -1 | 1) => {
      if (items.length === 0) return;
      setDirection(dir);
      setActive((current) => (current + dir + items.length) % items.length);
    },
    [items.length]
  );

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 60;
    if (info.offset.x < -threshold || info.velocity.x < -400) go(1);
    else if (info.offset.x > threshold || info.velocity.x > 400) go(-1);
  };

  if (items.length === 0) return null;

  const point = items[active];
  const prevPoint = items[(active - 1 + items.length) % items.length];
  const nextPoint = items[(active + 1) % items.length];
  const isClosing = point.id === closingCard.id;

  return (
    <section aria-label="Proof" className="bg-neutral-100">
      <div className="container tablet:px-10 laptop:px-20 py-16 laptop:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 laptop:mb-14">
          <div className="space-y-3 max-w-2xl">
            <SectionHeading>Proof, not promises</SectionHeading>
            <p className="text-neutral-600 text-500 leading-relaxed">
              Anyone can call themselves a strategist. Here&apos;s what the work
              actually moved — with context.
            </p>
          </div>
          <div className="hidden items-center gap-3 tablet:flex">
            <ArrowButton
              direction="prev"
              label="Previous proof"
              onClick={() => go(-1)}
            />
            <ArrowButton
              direction="next"
              label="Next proof"
              onClick={() => go(1)}
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: "spring", bounce: 0.28, duration: 0.9 }}
          className="relative overflow-hidden rounded-[2rem] border border-neutral-400/70 bg-[#ECEDEF]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(0,0,0,0.09) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          <div className="relative flex min-h-[360px] items-center justify-center px-4 py-12 tablet:min-h-[420px] tablet:px-16 laptop:min-h-[460px] laptop:px-24">
            <button
              type="button"
              aria-label={`Show ${prevPoint.label}`}
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 z-[1] hidden w-[min(42%,260px)] -translate-y-1/2 -rotate-[10deg] scale-[0.86] opacity-45 transition hover:opacity-70 tablet:block laptop:left-8"
            >
              <ProofCard
                point={prevPoint}
                icon={
                  cardIcons[(active - 1 + items.length) % items.length]
                }
                compact
                closing={prevPoint.id === closingCard.id}
              />
            </button>
            <button
              type="button"
              aria-label={`Show ${nextPoint.label}`}
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 z-[1] hidden w-[min(42%,260px)] -translate-y-1/2 rotate-[10deg] scale-[0.86] opacity-45 transition hover:opacity-70 tablet:block laptop:right-8"
            >
              <ProofCard
                point={nextPoint}
                icon={cardIcons[(active + 1) % items.length]}
                compact
                closing={nextPoint.id === closingCard.id}
              />
            </button>

            <div className="relative z-[2] w-full max-w-[420px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={point.id}
                  custom={direction}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={onDragEnd}
                  initial={{
                    opacity: 0,
                    x: direction >= 0 ? 80 : -80,
                    scale: 0.92,
                    rotate: direction >= 0 ? 4 : -4,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: 1,
                    rotate: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: direction >= 0 ? -70 : 70,
                    scale: 0.94,
                    rotate: direction >= 0 ? -3 : 3,
                  }}
                  transition={bounceIn}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <ProofCard
                    point={point}
                    icon={cardIcons[active]}
                    featured
                    closing={isClosing}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pb-8">
            <div className="tablet:hidden">
              <ArrowButton
                direction="prev"
                label="Previous proof"
                onClick={() => go(-1)}
              />
            </div>
            <div className="flex items-center gap-2">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to ${item.label}`}
                  aria-current={index === active}
                  onClick={() => {
                    setDirection(index > active ? 1 : -1);
                    setActive(index);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === active
                      ? "w-6 bg-[#8B5E3C]"
                      : "w-2 bg-neutral-900/25 hover:bg-neutral-900/40"
                  }`}
                />
              ))}
            </div>
            <div className="tablet:hidden">
              <ArrowButton
                direction="next"
                label="Next proof"
                onClick={() => go(1)}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ProofCard({
  point,
  icon,
  featured = false,
  compact = false,
  closing = false,
}: {
  point: ProofPoint;
  icon: ReactNode;
  featured?: boolean;
  compact?: boolean;
  closing?: boolean;
}) {
  return (
    <article
      className={`w-full rounded-2xl border border-neutral-400/90 bg-neutral-100 shadow-[0_18px_40px_rgba(0,0,0,0.1)] ${
        featured ? "p-5 tablet:p-6" : "p-4"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`grid shrink-0 place-items-center rounded-lg border-[1.5px] border-[#8B5E3C] bg-[#8B5E3C]/20 text-neutral-900 ${
              featured ? "h-11 w-11" : "h-9 w-9"
            }`}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`font-bold leading-tight text-neutral-900 ${
                  featured
                    ? "text-600 font-['Integral_CF',_sans-serif]"
                    : "truncate text-500"
                }`}
              >
                {point.metric}
              </h3>
              <span className="rounded-md bg-[#8B5E3C]/25 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-[#8B5E3C]">
                {closing ? "Next" : "Proof"}
              </span>
            </div>
            <p
              className={`mt-0.5 font-medium text-neutral-600 ${
                featured ? "text-400" : "truncate text-300"
              }`}
            >
              {point.label}
            </p>
          </div>
        </div>

        <span
          className={`relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-[#8B5E3C] ${
            compact ? "opacity-70" : ""
          }`}
          aria-hidden
        >
          <span className="absolute left-[1.15rem] top-0.5 h-5 w-5 rounded-full bg-neutral-100 shadow" />
        </span>
      </div>

      <div className={`mt-4 flex gap-3 ${featured ? "mt-5" : ""}`}>
        <span
          className={`shrink-0 rounded-full bg-[#8B5E3C] ${
            featured ? "mt-1 h-14 w-1.5" : "mt-0.5 h-10 w-1.5"
          }`}
        />
        <p
          className={`font-['IBM_Plex_Mono',_ui-monospace,_monospace] leading-relaxed text-neutral-600 ${
            featured
              ? "text-[0.86rem] tablet:text-[0.92rem]"
              : "line-clamp-3 text-[0.78rem]"
          }`}
        >
          {point.context}
        </p>
      </div>
    </article>
  );
}
