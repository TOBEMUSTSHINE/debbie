import { useEffect, useMemo, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { NavItem, SiteSettings } from "../shared/types";
import { useOffCanvas } from "../hooks/useOffCanvas";
import { track } from "../lib/analytics";
import { safeHref } from "../lib/safeUrl";
import hubPortrait from "../assets/images/nav-hub.jpg";

function safeNavPath(href: string): string {
  const safe = safeHref(href);
  // In-app NavLink only accepts relative paths
  if (safe?.startsWith("/")) return safe;
  return "/";
}

type Spoke = {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  cta?: boolean;
};

function IconGrid({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" fill="currentColor" />
    </svg>
  );
}

function IconBriefcase({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="3"
        y="8"
        width="18"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 8V6.5A2.5 2.5 0 0 1 11.5 4h1A2.5 2.5 0 0 1 15 6.5V8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M3 13h18" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function IconSpark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  );
}

function IconPerson({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconMail({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="3"
        y="6"
        width="18"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M4 8l8 5 8-5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function iconForHref(href: string, label: string): ReactNode {
  const key = `${href} ${label}`.toLowerCase();
  if (href === "/" || key.includes("home")) return <IconGrid />;
  if (key.includes("work") || key.includes("project")) return <IconBriefcase />;
  if (key.includes("experience") || key.includes("career")) return <IconSpark />;
  if (key.includes("about")) return <IconPerson />;
  if (key.includes("contact") || key.includes("talk")) return <IconMail />;
  return <IconBriefcase />;
}

function RadialNavModal({
  open,
  items,
  brand,
  onClose,
  panelRef,
}: {
  open: boolean;
  items: Spoke[];
  brand: string;
  onClose: () => void;
  panelRef: React.RefObject<HTMLElement | null>;
}) {
  const navigate = useNavigate();
  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 138;
  const spokeSize = 86;
  const hubSize = 92;

  const spokes = useMemo(() => {
    const n = items.length || 1;
    return items.map((item, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      return {
        ...item,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        angle,
      };
    });
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="min-[900px]:hidden fixed inset-0 z-40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-[#E8EAEE]/92 backdrop-blur-md"
            onClick={onClose}
          />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div
              ref={panelRef as React.RefObject<HTMLDivElement>}
              className="pointer-events-auto relative"
              style={{
                width: size,
                height: size,
                maxWidth: "92vw",
                maxHeight: "92vw",
              }}
            >
              <svg
                aria-hidden
                className="absolute inset-0 h-full w-full"
                viewBox={`0 0 ${size} ${size}`}
              >
                {spokes.map((spoke, i) => (
                  <motion.line
                    key={`line-${spoke.id}`}
                    x1={cx}
                    y1={cy}
                    x2={cx + spoke.x}
                    y2={cy + spoke.y}
                    stroke="#C9CDD4"
                    strokeWidth="1.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35, delay: 0.08 + i * 0.03 }}
                  />
                ))}
              </svg>

              <motion.button
                type="button"
                aria-label="Close navigation"
                onClick={onClose}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.4, delay: 0.05 }}
                className="absolute z-10 overflow-hidden rounded-[1.4rem] bg-neutral-900 shadow-[0_18px_40px_rgba(0,0,0,0.28)] ring-2 ring-neutral-900"
                style={{
                  width: hubSize,
                  height: hubSize,
                  left: cx - hubSize / 2,
                  top: cy - hubSize / 2,
                }}
              >
                <img
                  src={hubPortrait}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{ objectPosition: "68% 18%" }}
                />
                <span className="sr-only">Close {brand} menu</span>
              </motion.button>

              {spokes.map((spoke, i) => (
                <motion.button
                  key={spoke.id}
                  type="button"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    type: "spring",
                    bounce: 0.4,
                    delay: 0.1 + i * 0.04,
                  }}
                  onClick={() => {
                    onClose();
                    if (spoke.cta) {
                      track({
                        eventType: "cta_click",
                        meta: { cta: "radial_lets_talk" },
                      });
                    }
                    navigate(spoke.href);
                  }}
                  className={`absolute z-10 flex flex-col items-center justify-center gap-1 rounded-[1.2rem] border border-neutral-400/80 bg-neutral-100 px-2 text-center text-neutral-900 shadow-[0_10px_28px_rgba(0,0,0,0.08)] transition hover:border-neutral-900 hover:shadow-[0_14px_32px_rgba(0,0,0,0.12)] ${
                    spoke.cta ? "ring-1 ring-[#8B5E3C]/40" : ""
                  }`}
                  style={{
                    width: spokeSize,
                    height: spokeSize,
                    left: cx + spoke.x - spokeSize / 2,
                    top: cy + spoke.y - spokeSize / 2,
                  }}
                >
                  <span className="text-neutral-900">{spoke.icon}</span>
                  <span className="text-[0.65rem] font-semibold leading-tight tablet:text-[0.7rem]">
                    {spoke.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Header({
  settings,
  navigation,
}: {
  settings: SiteSettings;
  navigation: NavItem[];
}) {
  const {
    hamburgerToggle,
    isMobileMenuVisible,
    setIsMobileMenuVisible,
    hamburgerRef,
    sidebarRef,
  } = useOffCanvas();

  const radialItems = useMemo<Spoke[]>(() => {
    const base: Spoke[] = [
      {
        id: "home",
        label: "Home",
        href: "/",
        icon: <IconGrid />,
      },
      ...[...navigation]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => {
          const href = safeNavPath(item.href);
          return {
            id: item.id,
            label: item.label,
            href,
            icon: iconForHref(href, item.label),
          };
        }),
    ];
    const hasContact = base.some((i) => i.href === "/contact");
    if (!hasContact) {
      base.push({
        id: "talk",
        label: "Let's talk",
        href: "/contact",
        icon: <IconMail />,
        cta: true,
      });
    }
    return base;
  }, [navigation]);

  return (
    <header className="fixed top-0 left-0 z-50 w-full pt-4 tablet:pt-5">
      <div className="relative z-50 container tablet:px-10 laptop:px-20">
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.4, delay: 0.05 }}
          className="flex items-center justify-between gap-3 rounded-full border border-neutral-400/70 bg-neutral-100/90 px-4 py-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.08)] backdrop-blur-xl tablet:px-5 tablet:py-3"
        >
          <Link
            to="/"
            className="shrink-0 px-2 font-['Integral_CF',_sans-serif] text-500 font-bold tracking-tight tablet:text-600"
          >
            {settings.siteName.split(" ")[0]}
          </Link>

          <nav
            aria-label="Primary"
            className="hidden min-[900px]:flex items-center gap-1"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.id}
                to={safeNavPath(item.href)}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 font-medium transition-colors ${
                    isActive
                      ? "bg-neutral-900 text-neutral-100"
                      : "text-neutral-600 hover:bg-neutral-300 hover:text-neutral-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden min-[900px]:block shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="rounded-full bg-neutral-900 px-6 py-2.5 text-400 font-semibold text-neutral-100 shadow-[0_8px_20px_rgba(0,0,0,0.16)] transition-colors hover:bg-neutral-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              onClick={() => {
                track({
                  eventType: "cta_click",
                  meta: { cta: "header_lets_talk" },
                });
                window.location.href = "/contact";
              }}
            >
              Let's talk
            </motion.button>
          </div>

          <button
            ref={hamburgerRef}
            type="button"
            aria-label="Toggle menu"
            aria-expanded={isMobileMenuVisible}
            className="min-[900px]:hidden flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full"
            onClick={hamburgerToggle}
          >
            <span
              className={`block h-0.5 w-5 bg-neutral-900 transition ${
                isMobileMenuVisible ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-5 bg-neutral-900 transition ${
                isMobileMenuVisible ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-5 bg-neutral-900 transition ${
                isMobileMenuVisible ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </button>
        </motion.div>
      </div>

      <RadialNavModal
        open={isMobileMenuVisible}
        items={radialItems}
        brand={settings.siteName.split(" ")[0]}
        onClose={() => setIsMobileMenuVisible(false)}
        panelRef={sidebarRef}
      />
    </header>
  );
}
