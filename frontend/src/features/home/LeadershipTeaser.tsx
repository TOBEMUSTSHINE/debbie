import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SectionHeading } from "../../shared/ui/index";
import type { LeadershipItem } from "../../shared/types";

export function LeadershipTeaser({ items }: { items: LeadershipItem[] }) {
  return (
    <section aria-label="Leadership" className="bg-neutral-100">
      <div className="container tablet:px-10 laptop:px-20 py-20 space-y-10">
        <div className="space-y-3 max-w-2xl">
          <SectionHeading>Leadership & speaking</SectionHeading>
          <p className="text-neutral-600 leading-relaxed">
            Publicity under pressure — a differentiator, not a footnote.
          </p>
        </div>

        <div className="grid gap-6 tablet:grid-cols-3">
          {items.slice(0, 3).map((item, i) => (
            <motion.article
              key={item.id}
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", bounce: 0.5, delay: i * 0.12 }}
              className="border border-neutral-400 rounded-2xl p-6 space-y-3 bg-neutral-200"
            >
              <h3 className="font-bold text-500">{item.title}</h3>
              <p className="text-neutral-900 font-medium">{item.organization}</p>
              <p className="text-neutral-600 leading-relaxed">{item.summary}</p>
            </motion.article>
          ))}
        </div>

        <Link to="/about" className="inline-block font-medium text-neutral-900 hover:underline">
          More about leadership & education →
        </Link>
      </div>
    </section>
  );
}
