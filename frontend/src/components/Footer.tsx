import type { SiteSettings } from "../shared/types";
import { track } from "../lib/analytics";

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-transparent pb-4 pt-2">
      <div className="mx-auto w-[99.99%] px-1">
        <div className="rounded-[1.9rem] bg-neutral-900 px-6 py-10 shadow-[0_16px_45px_rgba(0,0,0,0.35)] tablet:px-10 tablet:py-12">
          <div className="grid gap-10 laptop:grid-cols-[1.35fr_2fr]">
            <div className="space-y-4">
              <p className="font-['Integral_CF',_sans-serif] text-700 font-bold text-neutral-100">
                {settings.siteName}
              </p>
              <p className="max-w-sm text-500 leading-relaxed text-neutral-300">
                {settings.professionalTitle} · {settings.location}
              </p>
              <p className="text-500 text-neutral-300">
                Sign up for updates on projects, speaking, and collaborations.
              </p>
              <div className="flex max-w-sm items-center gap-2 rounded-full border border-neutral-600 bg-[#171717] p-1">
                <span className="flex-1 truncate px-3 text-400 text-neutral-100">
                  {settings.email}
                </span>
                <a
                  href={`mailto:${settings.email}`}
                  className="rounded-full bg-brown px-4 py-2 text-300 font-semibold text-neutral-100 transition hover:opacity-90"
                  onClick={() =>
                    track({ eventType: "contact_click", meta: { channel: "email" } })
                  }
                >
                  Submit
                </a>
              </div>
              <p className="max-w-sm text-300 text-neutral-500">
                By connecting, you agree to receive Debbie&apos;s updates and project
                announcements.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 tablet:grid-cols-4">
              <div className="space-y-3">
                <p className="text-400 font-semibold uppercase tracking-wide text-brown">
                  Work
                </p>
                <p className="text-500 text-neutral-100">Content strategy</p>
                <p className="text-500 text-neutral-100">Social media</p>
                <p className="text-500 text-neutral-100">Creative direction</p>
              </div>
              <div className="space-y-3">
                <p className="text-400 font-semibold uppercase tracking-wide text-brown">
                  About
                </p>
                <p className="text-500 text-neutral-100">Leadership</p>
                <p className="text-500 text-neutral-100">Experience</p>
                <p className="text-500 text-neutral-100">Public speaking</p>
              </div>
              <div className="space-y-3">
                <p className="text-400 font-semibold uppercase tracking-wide text-brown">
                  Connect
                </p>
                <a
                  className="block text-500 text-neutral-100 transition hover:text-brown"
                  href={`mailto:${settings.email}`}
                  onClick={() =>
                    track({ eventType: "contact_click", meta: { channel: "email" } })
                  }
                >
                  Email
                </a>
                <a
                  className="block text-500 text-neutral-100 transition hover:text-brown"
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    track({
                      eventType: "contact_click",
                      meta: { channel: "whatsapp" },
                    })
                  }
                >
                  WhatsApp
                </a>
                <p className="text-500 text-neutral-100">{settings.socialHandle}</p>
              </div>
              <div className="space-y-3">
                <p className="text-400 font-semibold uppercase tracking-wide text-brown">
                  Policies
                </p>
                <p className="text-500 text-neutral-100">Terms</p>
                <p className="text-500 text-neutral-100">Privacy</p>
                <p className="text-500 text-neutral-100">Contact</p>
              </div>
            </div>
          </div>

          <p className="mt-10 border-t border-neutral-600 pt-5 text-center text-400 text-neutral-300">
            © {year} {settings.siteName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
