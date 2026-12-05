import { motion } from "framer-motion";
import { SectionHeading } from "../../shared/ui/index";
import type { Capability } from "../../shared/types";
import healthCardsImage from "../../assets/images/cap-health-cards.jpg";
import strategyImage from "../../assets/images/cap-strategy.jpg";
import creativeImage from "../../assets/images/cap-creative.jpg";
import executiveImage from "../../assets/images/cap-executive.jpg";
import conferenceImage from "../../assets/images/cap-conference.jpg";

const heroCardImages = [strategyImage, executiveImage];
const miniCardImages = [conferenceImage, creativeImage, healthCardsImage];

export function Capabilities({ items }: { items: Capability[] }) {
  const ordered = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const heroCards = ordered.slice(0, 2);
  const miniCards = ordered.slice(2, 5);

  return (
    <section aria-label="Capabilities" className="bg-neutral-200">
      <div className="container tablet:px-10 laptop:px-20 py-20 space-y-10">
        <div className="space-y-3 max-w-2xl">
          <SectionHeading>What I bring to a room</SectionHeading>
          <p className="text-neutral-600 leading-relaxed">
            No buzzword soup — grouped services in plain terms.
          </p>
        </div>

        <div className="grid gap-5 tablet:grid-cols-2">
          {heroCards.map((cap, i) => (
            <motion.div
              key={cap.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", bounce: 0.35, delay: i * 0.08 }}
              className={`grid grid-cols-[1.15fr_0.85fr] overflow-hidden rounded-[1.8rem] border border-neutral-300 ${
                i % 2 === 0 ? "bg-[#EBD6FA]" : "bg-[#F3E5BD]"
              }`}
            >
              <div className="space-y-3 px-5 py-5">
                <p className="text-[0.68rem] uppercase tracking-wide text-neutral-600 font-semibold">
                  {cap.groupName}
                </p>
                <h3 className="text-700 font-semibold leading-tight text-neutral-900">
                  {cap.title}
                </h3>
                <p className="text-400 leading-relaxed text-neutral-700 line-clamp-3">
                  {cap.description}
                </p>
                <span className="inline-flex items-center rounded-full bg-neutral-900 px-4 py-2 text-300 font-semibold text-neutral-100">
                  Learn more →
                </span>
              </div>
              <div className="m-2 overflow-hidden rounded-[1.2rem] bg-neutral-100/70">
                <img
                  src={heroCardImages[i] || healthCardsImage}
                  alt={cap.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 tablet:grid-cols-3">
          {miniCards.map((cap, i) => (
            <motion.article
              key={cap.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", bounce: 0.35, delay: 0.12 + i * 0.06 }}
              className="grid grid-cols-[92px_1fr_auto] items-center overflow-hidden rounded-[1.35rem] border border-neutral-300 bg-neutral-100"
            >
              <img
                src={miniCardImages[i] || healthCardsImage}
                alt={cap.title}
                className="h-[92px] w-[92px] object-cover"
              />
              <div className="px-4 py-3">
                <p className="text-600 font-semibold leading-tight text-neutral-900">
                  {cap.title}
                </p>
                <p className="mt-1 text-300 text-neutral-600 line-clamp-1">
                  {cap.groupName}
                </p>
              </div>
              <span className="px-4 text-neutral-500">→</span>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
