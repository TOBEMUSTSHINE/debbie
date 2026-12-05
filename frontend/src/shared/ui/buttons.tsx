import type { ReactNode } from "react";
import { motion } from "framer-motion";

type Props = {
  children: ReactNode;
  extraClasses?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

const bounce = { type: "spring" as const, stiffness: 500, damping: 14 };

export function ContainedButton({
  children,
  extraClasses = "",
  type = "button",
  onClick,
  disabled,
}: Props) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      transition={bounce}
      className={`block text-neutral-100 rounded-full bg-primary hover:bg-primary/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${extraClasses}`}
    >
      {children}
    </motion.button>
  );
}

export function OutlinedButton({
  children,
  extraClasses = "",
  type = "button",
  onClick,
  disabled,
}: Props) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      transition={bounce}
      className={`block border-2 border-solid border-primary rounded-full hover:bg-primary text-primary hover:text-neutral-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${extraClasses}`}
    >
      {children}
    </motion.button>
  );
}
