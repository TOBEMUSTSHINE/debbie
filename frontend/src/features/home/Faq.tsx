import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHeading } from "../../shared/ui/index";

const faqs = [
  {
    question: "What kind of projects do you take on?",
    answer:
      "Content strategy, social media direction, creative campaigns, brand storytelling, and event publicity — especially where attention needs to turn into action.",
  },
  {
    question: "Do you work with brands, teams, or individuals?",
    answer:
      "All three. I’ve supported brands, campus communities, leadership teams, and creators who need clarity, creative direction, and execution that lands.",
  },
  {
    question: "How do collaborations usually start?",
    answer:
      "With a short conversation about goals, audience, and timeline. From there we shape a clear brief, creative direction, and a practical delivery plan.",
  },
  {
    question: "Can you lead strategy and still stay hands-on?",
    answer:
      "Yes. I move between big-picture strategy and day-to-day creative execution — so ideas stay sharp from concept through publishing.",
  },
  {
    question: "Where are you based, and how do we work together?",
    answer:
      "I’m open to remote and hybrid collaborations. We can align over email, WhatsApp, or a call — whichever keeps the work moving smoothly.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section aria-label="Frequently asked questions" className="bg-neutral-100">
      <div className="container tablet:px-10 laptop:px-20 py-20 space-y-10">
        <div className="space-y-3 max-w-2xl">
          <SectionHeading>FAQ</SectionHeading>
          <p className="text-neutral-600 leading-relaxed">
            Quick answers before we start a conversation.
          </p>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={item.question}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", bounce: 0.35, delay: index * 0.05 }}
                className="overflow-hidden rounded-2xl border border-neutral-400 bg-neutral-200"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-500 font-semibold text-neutral-900">
                    {item.question}
                  </span>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brown text-neutral-100 transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                    aria-hidden
                  >
                    +
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", bounce: 0.25, duration: 0.45 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-neutral-400 px-5 py-4 text-500 leading-relaxed text-neutral-600">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
