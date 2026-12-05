import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ContainedButton } from "../../shared/ui/index";
import type { SiteSettings } from "../../shared/types";
import { track } from "../../lib/analytics";

export function ClosingCta({ settings }: { settings: SiteSettings }) {
  return (
    <section aria-label="Call to action" className="pt-12 pb-20 tablet:pt-16 tablet:pb-28">
      <div className="container tablet:px-10 laptop:px-20">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", bounce: 0.4 }}
          className="relative px-2 py-10 text-center tablet:px-6 tablet:py-12"
        >
          <div className="relative mx-auto max-w-3xl space-y-5">
            <h2 className="text-800 font-bold font-['Integral_CF',_sans-serif] leading-tight text-neutral-900">
              {settings.closingCtaHeadline}
            </h2>
            <p className="mx-auto max-w-2xl text-500 text-neutral-600 leading-relaxed">
              {settings.closingCtaBody}
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link to="/contact">
                <ContainedButton
                  type="button"
                  extraClasses="px-7 py-3 text-400 font-semibold bg-[#3D2818] text-neutral-100 hover:bg-[#2E1C10] shadow-[0_8px_18px_rgba(61,40,24,0.4)]"
                  onClick={() =>
                    track({ eventType: "cta_click", meta: { cta: "closing" } })
                  }
                >
                  Start a conversation
                </ContainedButton>
              </Link>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center rounded-full border border-[#5A3A24] bg-[#EEDDCB] px-7 py-3 font-semibold text-[#2E1C10] shadow-[0_6px_14px_rgba(61,40,24,0.18)] transition hover:bg-[#E3CDB6]"
                onClick={() =>
                  track({ eventType: "contact_click", meta: { channel: "email" } })
                }
              >
                Contact us
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
