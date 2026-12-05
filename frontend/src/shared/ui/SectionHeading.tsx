import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function SectionHeading({
  children,
  extraClasses = "",
}: {
  children: ReactNode;
  extraClasses?: string;
}) {
  return (
    <motion.h2
      initial={{ y: -24, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: "spring", duration: 1, bounce: 0.4, delay: 0.15 }}
      className={`text-800 text-neutral-900 font-bold font-['Integral_CF',_sans-serif] leading-tight ${extraClasses}`}
    >
      {children}
    </motion.h2>
  );
}
