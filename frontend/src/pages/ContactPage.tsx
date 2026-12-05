import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { SiteSettings } from "../shared/types";
import { submitContact } from "../lib/api";
import { track } from "../lib/analytics";
import { safeHref } from "../lib/safeUrl";
import contactHand from "../assets/images/contact-hand-source.jpg";
import contactMobileBg from "../assets/images/contact-mobile-bg.jpg";
import debbiePortrait from "../assets/images/debbie-portrait.jpg";

const pillars = [
  {
    title: "Strategy",
    body: "Plans that align audience, voice, and outcomes.",
  },
  {
    title: "Creative",
    body: "Direction that connects brand to the people watching.",
  },
  {
    title: "Delivery",
    body: "Brief to publish — sharp, usable, on time.",
  },
];

function useIsMobile(maxWidth = 767) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(`(max-width: ${maxWidth}px)`).matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${maxWidth}px)`);
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [maxWidth]);

  return isMobile;
}

function NikeSwoosh({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 69 32"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M68.9 3.2C48.2 8.4 29.6 19.2 18.4 27.8c-3.2 2.5-8.4 6.4-12.7 3.8-3.1-1.9-.4-5.6 1.8-7.5C19.2 14.2 39.6 4.6 62.4.8c3.6-.6 8.4-1.6 6.5 2.4z" />
    </svg>
  );
}

function PillLink({
  href,
  label,
  external,
  onClick,
}: {
  href: string;
  label: string;
  external?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      onClick={onClick}
      className="group inline-flex max-w-full items-center gap-2 rounded-full border border-neutral-400 bg-neutral-100 px-3.5 py-2 text-300 font-medium text-neutral-900 transition hover:border-neutral-900"
    >
      <span className="truncate">{label}</span>
      <span
        aria-hidden
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-neutral-400 text-[0.65rem] text-neutral-900 transition group-hover:border-neutral-900 group-hover:bg-neutral-900 group-hover:text-neutral-100"
      >
        →
      </span>
    </a>
  );
}

function NotifRow({
  icon,
  title,
  time,
  body,
  href,
  external,
  onClick,
  asButton,
}: {
  icon: ReactNode;
  title: string;
  time: string;
  body: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  asButton?: boolean;
}) {
  const className =
    "flex w-full items-start gap-3 rounded-[1.35rem] border border-white/80 bg-white/78 px-3.5 py-3 text-left shadow-[0_10px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl";

  const inner = (
    <>
      <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#123526] text-neutral-100 shadow-sm ring-[1.5px] ring-white/90">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[0.95rem] font-bold text-neutral-900">
            {title}
          </span>
          <span className="shrink-0 text-[0.7rem] text-neutral-500">{time}</span>
        </span>
        <span className="mt-0.5 block text-[0.82rem] leading-snug text-neutral-700">
          {body}
        </span>
      </span>
    </>
  );

  if (asButton) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {inner}
      </button>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        onClick={onClick}
        className={className}
      >
        {inner}
      </a>
    );
  }

  return <div className={className}>{inner}</div>;
}

export function ContactPage({ settings }: { settings: SiteSettings }) {
  const socialHref = safeHref(settings.socialUrl);
  const isMobile = useIsMobile();
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composePage, setComposePage] = useState(0);
  const firstName = settings.siteName.split(" ")[0];
  const composePageCount = 3;

  function openCompose() {
    setComposePage(0);
    setComposeOpen(true);
  }

  function closeCompose() {
    setComposeOpen(false);
    setComposePage(0);
  }

  useEffect(() => {
    if (!composeOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [composeOpen]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accepted) {
      setStatus("error");
      setError("Please accept the terms to continue.");
      return;
    }

    const form = new FormData(e.currentTarget);
    const company = String(form.get("company") || "").trim();
    const messageRaw = String(form.get("message") || "");
    const message = company
      ? `Company / brand: ${company}\n\n${messageRaw}`
      : messageRaw;

    const name = String(form.get("name") || "");
    const email = String(form.get("email") || "");

    try {
      const result = await submitContact({
        name,
        email,
        message,
        honeypot: String(form.get("website") || ""),
      });
      setStatus("ok");
      setError("");
      track({ eventType: "cta_click", meta: { cta: "contact_form" } });
      e.currentTarget.reset();
      setAccepted(false);
      setComposeOpen(false);
      setComposePage(0);
      // Build WA deep-link on the client from public settings (API no longer returns admin number)
      if (result.whatsappSent && settings.whatsapp) {
        const phone = settings.whatsapp.replace(/\D/g, "");
        const text = encodeURIComponent(
          `New portfolio enquiry\n\nName: ${name}\nEmail: ${email}\n\n${message}`
        );
        window.location.assign(`https://wa.me/${phone}?text=${text}`);
      }
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const desktopInputClass =
    "w-full rounded-xl border border-neutral-400 bg-[#F3F4F6] px-3.5 py-2.5 text-400 text-neutral-900 outline-none transition placeholder:text-neutral-500 focus:border-neutral-900 focus:bg-neutral-100";

  if (isMobile) {
    return (
      <div className="relative isolate min-h-[calc(100dvh-92px)] overflow-hidden">
        {/* Full-bleed lifestyle photo — the hero. UI only floats on top. */}
        <img
          src={contactMobileBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
        />

        {/*
          Reference layout (exact structure):
          1. Photo fills the frame
          2. Mid-frame: a narrow cluster (~85% width)
          3. Row: “Notification Center” (left, white) + circular white ✕ (right)
          4. Directly under that: ONE frosted glass notification card
          5. ONE peek card behind it, offset slightly down — stack depth only
          Nothing else competes with the photo until the card is opened.
        */}
        <div className="relative z-10 flex min-h-[calc(100dvh-92px)] items-center justify-center px-[7%]">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.65 }}
            className="w-full max-w-[352px] -translate-y-[4%]"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[1.02rem] font-semibold leading-none tracking-[-0.01em] text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]">
                Notification Center
              </p>
              <Link
                to="/"
                aria-label="Close contact"
                className="grid h-[30px] w-[30px] place-items-center rounded-full bg-[#FFFFFF] text-[0.8rem] leading-none text-neutral-900 shadow-[0_2px_10px_rgba(0,0,0,0.18)]"
              >
                ✕
              </Link>
            </div>

            <div className="relative pb-4">
              {/* Stacked white cards behind — same language as the reference */}
              <div
                aria-hidden
                className="absolute inset-x-[14px] top-[18px] h-[76px] rounded-[22px] border border-[#D7DCE3] bg-[#FFFFFF] shadow-[0_8px_20px_rgba(0,0,0,0.08)]"
              />
              <div
                aria-hidden
                className="absolute inset-x-[7px] top-[9px] h-[76px] rounded-[22px] border border-[#E2E6EB] bg-[#FFFFFF] shadow-[0_8px_22px_rgba(0,0,0,0.1)]"
              />

              {/* Main white notification card */}
              <button
                type="button"
                onClick={openCompose}
                className="relative z-10 flex w-full items-start gap-3 rounded-[22px] border border-[#E8EBEF] bg-[#FFFFFF] px-[14px] py-[14px] text-left shadow-[0_14px_36px_rgba(0,0,0,0.14)]"
              >
                <span className="mt-[1px] grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#0F2F22] ring-1 ring-black/5">
                  <img
                    src={debbiePortrait}
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                </span>
                <span className="min-w-0 flex-1 pt-[1px]">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[0.98rem] font-bold leading-none text-neutral-900">
                      {firstName}
                    </span>
                    <span className="shrink-0 text-[0.72rem] leading-none text-neutral-500">
                      now
                    </span>
                  </span>
                  <span className="mt-[6px] block text-[0.84rem] leading-[1.25] text-neutral-800">
                    Tap to open and let&apos;s make something that earns
                    attention.
                  </span>
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Compact glass card — fixed height/width matching reference */}
        <AnimatePresence>
          {composeOpen && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center px-[1%]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                aria-label="Dismiss"
                className="absolute inset-0 bg-black/45"
                onClick={closeCompose}
              />

              <motion.form
                role="dialog"
                aria-modal="true"
                aria-label={`Message ${firstName}`}
                onSubmit={onSubmit}
                initial={{ opacity: 0, y: 22, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.97 }}
                transition={{ type: "spring", bounce: 0.34, duration: 0.5 }}
                className="relative z-10 flex w-[98%] flex-col overflow-hidden rounded-[1.85rem] shadow-[0_22px_50px_rgba(0,0,0,0.28)]"
                style={{
                  height: "min(56dvh, 460px)",
                  maxHeight: "460px",
                }}
              >
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(160deg, #FF9A4A 0%, #E86732 32%, #6A9A96 68%, #3F7586 100%)",
                  }}
                />
                {/* Soft wash so dark type stays readable on teal */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/20 to-white/30"
                />

                <div className="relative z-10 flex h-full min-h-0 flex-col px-4 pb-4 pt-4">
                  <div className="flex shrink-0 items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#1a1c1e]/20 bg-[#FFFFFF]/90 text-[#1a1c1e] shadow-sm">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                          />
                        </svg>
                      </span>
                      <p className="truncate text-[1rem] font-bold tracking-tight text-[#111111]">
                        Let&apos;s talk
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeCompose}
                      aria-label="Close"
                      className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border-2 border-[#FFFFFF] bg-[#FFFFFF] shadow-sm"
                    >
                      <img
                        src={debbiePortrait}
                        alt=""
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                  </div>

                  <p className="mt-3.5 shrink-0 text-[0.8rem] font-semibold text-[#111111]">
                    {settings.siteName}
                  </p>
                  <span className="mt-2 inline-flex w-fit shrink-0 rounded-full bg-[#FFFFFF] px-3.5 py-1 text-[0.72rem] font-bold text-[#111111] shadow-sm">
                    {["Connect", "Scope", "Message"][composePage]}
                  </span>

                  <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-14 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <AnimatePresence mode="wait">
                      {composePage === 0 && (
                        <motion.div
                          key="glass-0"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3.5"
                        >
                          <p className="text-[1.2rem] font-bold leading-[1.25] tracking-[-0.02em] text-[#111111]">
                            Hey — let&apos;s make something that earns
                            attention. Prefer a direct line? →
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(
                              [
                                {
                                  href: `mailto:${settings.email}`,
                                  label: "Email",
                                  channel: "email",
                                },
                                {
                                  href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`,
                                  label: "WhatsApp",
                                  channel: "whatsapp",
                                  external: true,
                                },
                                {
                                  href: `tel:${settings.phonePrimary}`,
                                  label: "Call",
                                  channel: "phone",
                                },
                                socialHref
                                  ? {
                                      href: socialHref,
                                      label: settings.socialHandle,
                                      channel: "social",
                                      external: true,
                                    }
                                  : null,
                              ] as Array<{
                                href: string;
                                label: string;
                                channel: string;
                                external?: boolean;
                              } | null>
                            )
                              .filter(Boolean)
                              .map((link) => (
                                <a
                                  key={link!.channel}
                                  href={link!.href}
                                  {...(link!.external
                                    ? { target: "_blank", rel: "noreferrer" }
                                    : {})}
                                  onClick={() =>
                                    track({
                                      eventType: "contact_click",
                                      meta: { channel: link!.channel },
                                    })
                                  }
                                  className="rounded-full border border-[#111111]/70 bg-[#FFFFFF] px-3 py-1.5 text-[0.75rem] font-semibold text-[#111111] shadow-sm"
                                >
                                  {link!.label}
                                </a>
                              ))}
                          </div>
                        </motion.div>
                      )}

                      {composePage === 1 && (
                        <motion.div
                          key="glass-1"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3"
                        >
                          <p className="text-[1.15rem] font-bold leading-[1.25] tracking-[-0.02em] text-[#111111]">
                            Here&apos;s what working together usually covers →
                          </p>
                          <ul className="space-y-2">
                            {pillars.map((item) => (
                              <li
                                key={item.title}
                                className="rounded-xl border border-[#111111]/10 bg-[#FFFFFF]/92 px-3 py-2 shadow-sm"
                              >
                                <p className="text-[0.8rem] font-bold text-[#111111]">
                                  {item.title}
                                </p>
                                <p className="mt-0.5 text-[0.7rem] leading-snug text-[#333333]">
                                  {item.body}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}

                      {composePage === 2 && (
                        <motion.div
                          key="glass-2"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-2"
                        >
                          <p className="mb-0.5 text-[1.05rem] font-bold leading-[1.2] tracking-[-0.02em] text-[#111111]">
                            Tell me what you&apos;re building →
                          </p>
                          <input
                            name="name"
                            required={composePage === 2}
                            autoComplete="name"
                            placeholder="Full name"
                            className="w-full rounded-lg border border-[#111111]/15 bg-[#FFFFFF] px-3 py-2 text-[0.82rem] text-[#111111] outline-none placeholder:text-[#666666]"
                          />
                          <input
                            name="company"
                            autoComplete="organization"
                            placeholder="Company / brand (optional)"
                            className="w-full rounded-lg border border-[#111111]/15 bg-[#FFFFFF] px-3 py-2 text-[0.82rem] text-[#111111] outline-none placeholder:text-[#666666]"
                          />
                          <input
                            name="email"
                            type="email"
                            required={composePage === 2}
                            autoComplete="email"
                            placeholder="Email"
                            className="w-full rounded-lg border border-[#111111]/15 bg-[#FFFFFF] px-3 py-2 text-[0.82rem] text-[#111111] outline-none placeholder:text-[#666666]"
                          />
                          <input
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            className="hidden"
                            aria-hidden="true"
                          />
                          <textarea
                            name="message"
                            required={composePage === 2}
                            rows={2}
                            minLength={10}
                            placeholder="Project goals…"
                            className="w-full resize-none rounded-lg border border-[#111111]/15 bg-[#FFFFFF] px-3 py-2 text-[0.82rem] text-[#111111] outline-none placeholder:text-[#666666]"
                          />
                          <label className="flex items-start gap-2 text-[0.7rem] leading-snug text-[#222222]">
                            <input
                              type="checkbox"
                              checked={accepted}
                              onChange={(e) => setAccepted(e.target.checked)}
                              className="mt-0.5 h-3.5 w-3.5 rounded border-[#111111]/40"
                            />
                            <span>
                              I accept {firstName}&apos;s terms for this
                              enquiry.
                            </span>
                          </label>
                          <button
                            type="submit"
                            className="w-full rounded-full bg-[#111111] px-3 py-2.5 text-[0.8rem] font-semibold text-[#FFFFFF]"
                          >
                            Send Message
                          </button>
                          {status === "ok" && (
                            <p className="text-[0.7rem] font-semibold text-[#111111]">
                              Sent — Debbie will reply soon.
                            </p>
                          )}
                          {status === "error" && (
                            <p className="rounded-lg bg-[#FFFFFF]/95 px-2 py-1 text-[0.7rem] font-semibold text-[#8B1A0A]">
                              {error}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="mt-auto flex shrink-0 items-end justify-between gap-4 pt-3">
                    <div className="min-w-0">
                      <p className="font-['Integral_CF',_sans-serif] text-[0.9rem] font-bold tracking-wide text-[#111111]">
                        {String(composePage + 1).padStart(2, "0")}
                        <span className="mx-1.5 font-sans text-[0.75rem] font-normal text-[#333333]">
                          —
                        </span>
                        {String(composePageCount).padStart(2, "0")}
                      </p>
                      <div className="mt-1.5 h-px w-14 bg-[#111111]/50" />
                    </div>

                    <div className="flex shrink-0 flex-col gap-3.5">
                      <motion.button
                        type="button"
                        disabled={composePage === 0}
                        onClick={() =>
                          setComposePage((p) => Math.max(0, p - 1))
                        }
                        whileTap={{ scale: 0.92 }}
                        aria-label="Previous"
                        className="grid h-11 w-11 place-items-center rounded-full border border-[#111111]/25 bg-[#FFFFFF] text-[#111111] shadow-[0_4px_14px_rgba(0,0,0,0.18)] disabled:opacity-35"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-[18px] w-[18px]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 19l-7-7 7-7"
                          />
                        </svg>
                      </motion.button>
                      <motion.button
                        type="button"
                        disabled={composePage === composePageCount - 1}
                        onClick={() =>
                          setComposePage((p) =>
                            Math.min(composePageCount - 1, p + 1)
                          )
                        }
                        whileTap={{ scale: 0.92 }}
                        aria-label="Next"
                        className="relative grid h-11 w-11 place-items-center rounded-full border border-[#111111]/25 bg-[#FFFFFF] text-[#111111] shadow-[0_4px_14px_rgba(0,0,0,0.18)] disabled:opacity-35"
                      >
                        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#FF6A2B] px-1 text-[0.6rem] font-bold text-[#FFFFFF] shadow-sm">
                          {Math.max(composePageCount - composePage - 1, 0) ||
                            "•"}
                        </span>
                        <svg
                          viewBox="0 0 24 24"
                          className="h-[18px] w-[18px]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="bg-[#F3F4F6] py-8">
      <div className="container tablet:px-10 laptop:px-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.28, duration: 0.75 }}
          className="relative overflow-hidden rounded-[1.5rem] border border-neutral-400/80 bg-neutral-100 shadow-[0_16px_40px_rgba(0,0,0,0.06)]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[48%] overflow-hidden laptop:block"
          >
            <img
              src={contactHand}
              alt=""
              className="absolute -left-[8%] top-[18%] w-[92%] max-w-none rotate-[-8deg] opacity-[0.12] mix-blend-multiply"
              draggable={false}
            />
          </div>

          <div className="relative z-10 grid gap-8 p-7 laptop:grid-cols-[0.95fr_1.05fr] laptop:gap-10 laptop:p-8">
            <div className="relative flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="max-w-sm text-400 leading-relaxed text-neutral-600">
                  Let&apos;s make something that earns attention — together.
                </p>
                <h1 className="font-['Integral_CF',_sans-serif] text-[clamp(2.2rem,6vw,3.75rem)] font-bold leading-[0.92] tracking-tight text-neutral-900">
                  just
                  <br />
                  send it.
                </h1>
                <div className="pt-1 text-neutral-900">
                  <NikeSwoosh className="h-5 w-11" />
                </div>
              </div>

              <div className="grid gap-4 tablet:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-300 font-semibold text-neutral-900">
                    You don&apos;t like forms?
                  </p>
                  <p className="text-[0.78rem] leading-relaxed text-neutral-600">
                    Email or WhatsApp Debbie directly.
                  </p>
                  <div className="flex flex-col items-start gap-1.5 pt-0.5">
                    <PillLink
                      href={`mailto:${settings.email}`}
                      label={settings.email}
                      onClick={() =>
                        track({
                          eventType: "contact_click",
                          meta: { channel: "email" },
                        })
                      }
                    />
                    <PillLink
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                      label={`WhatsApp ${settings.whatsapp}`}
                      external
                      onClick={() =>
                        track({
                          eventType: "contact_click",
                          meta: { channel: "whatsapp" },
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-300 font-semibold text-neutral-900">
                    Prefer a call?
                  </p>
                  <p className="text-[0.78rem] leading-relaxed text-neutral-600">
                    Open to projects, roles, and collaborations.
                  </p>
                  <div className="flex flex-col items-start gap-1.5 pt-0.5">
                    <PillLink
                      href={`tel:${settings.phonePrimary}`}
                      label={settings.phonePrimary}
                      onClick={() =>
                        track({
                          eventType: "contact_click",
                          meta: { channel: "phone" },
                        })
                      }
                    />
                    {socialHref && (
                      <PillLink
                        href={socialHref}
                        label={settings.socialHandle}
                        external
                        onClick={() =>
                          track({
                            eventType: "contact_click",
                            meta: { channel: "social" },
                          })
                        }
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid gap-3 tablet:grid-cols-3">
                {pillars.map((item) => (
                  <div key={item.title} className="space-y-1">
                    <p className="text-300 font-semibold text-neutral-900">
                      {item.title}
                    </p>
                    <p className="text-[0.72rem] leading-snug text-neutral-600">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={onSubmit} className="space-y-2.5">
                <div className="grid gap-2.5 tablet:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-[0.7rem] font-medium text-neutral-600">
                      Full Name
                    </span>
                    <input
                      name="name"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      className={desktopInputClass}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[0.7rem] font-medium text-neutral-600">
                      Company / brand
                    </span>
                    <input
                      name="company"
                      autoComplete="organization"
                      placeholder="Optional"
                      className={desktopInputClass}
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[0.7rem] font-medium text-neutral-600">
                    Email Address
                  </span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@brand.com"
                    className={desktopInputClass}
                  />
                </label>

                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <label className="block space-y-1">
                  <span className="text-[0.7rem] font-medium text-neutral-600">
                    Tell us about your project
                  </span>
                  <textarea
                    name="message"
                    required
                    rows={3}
                    minLength={10}
                    placeholder="Goals, timeline, what success looks like…"
                    className={`${desktopInputClass} resize-y rounded-[0.9rem]`}
                  />
                </label>

                <label className="flex items-start gap-2.5 pt-0.5 text-[0.72rem] text-neutral-600">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-neutral-400"
                  />
                  <span>
                    I accept {firstName}&apos;s terms and privacy policy for
                    this enquiry.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full border border-neutral-900 bg-neutral-100 px-5 py-2.5 text-400 font-semibold text-neutral-900 transition hover:bg-neutral-900 hover:text-neutral-100"
                >
                  Send Message
                </button>

                {status === "ok" && (
                  <p className="text-300 text-[#2F6B4F]">
                    Message sent. Debbie will get back to you.
                  </p>
                )}
                {status === "error" && (
                  <p className="text-300 text-accent-900">{error}</p>
                )}
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
