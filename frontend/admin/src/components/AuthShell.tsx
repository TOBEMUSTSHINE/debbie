import type { FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import portrait from "../assets/debbie-portrait.jpg";

export const authFieldClass =
  "w-full rounded-[14px] border-0 bg-[#F0F0F0] px-4 py-[15px] text-[0.95rem] text-[#111111] outline-none placeholder:text-[#9A9A9A] focus:ring-2 focus:ring-black/10";

type AuthShellProps = {
  title: string;
  switchPrompt: string;
  switchLabel: string;
  switchTo: string;
  submitLabel: string;
  loading?: boolean;
  loadingLabel?: string;
  error?: string;
  showForgot?: boolean;
  children: ReactNode;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
};

export function AuthShell({
  title,
  switchPrompt,
  switchLabel,
  switchTo,
  submitLabel,
  loading,
  loadingLabel,
  error,
  showForgot,
  children,
  onSubmit,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#000000]">
      {/* Soft pastel bokeh */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute left-[8%] top-[7%] h-3 w-3 rounded-full bg-[#B8F0C8]/90 blur-[1px]" />
        <span className="absolute left-[22%] top-[18%] h-2 w-2 rounded-full bg-[#FFFFFF]/70" />
        <span className="absolute right-[18%] top-[10%] h-[18px] w-[18px] rounded-full bg-[#F5B8D0]/85 blur-[0.5px]" />
        <span className="absolute right-[28%] top-[22%] h-2.5 w-2.5 rounded-full bg-[#D4F5C8]/80" />
        <span className="absolute left-[40%] top-[6%] h-1.5 w-1.5 rounded-full bg-[#FFFFFF]/50" />
        <span className="absolute right-[8%] top-[28%] h-2 w-2 rounded-full bg-[#FFFFFF]/40" />
        <span className="absolute left-[12%] top-[32%] h-4 w-4 rounded-full bg-[#E8A0C0]/35 blur-[2px]" />
      </div>

      {/* Top brand / avatars */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-end px-6 pb-8 pt-14">
        <div className="relative mb-8 h-[118px] w-[168px]">
          <span className="absolute left-0 top-0 grid h-[58px] w-[58px] place-items-center overflow-hidden rounded-full bg-[#F7B3C8] ring-[3px] ring-[#F7B3C8]/40">
            <img
              src={portrait}
              alt=""
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="absolute right-0 top-1 grid h-[58px] w-[58px] place-items-center overflow-hidden rounded-full bg-[#A8C4F0] ring-[3px] ring-[#A8C4F0]/40">
            <img
              src={portrait}
              alt=""
              className="h-full w-full scale-110 object-cover object-[center_20%]"
            />
          </span>
          <span className="absolute bottom-0 left-1/2 grid h-[62px] w-[62px] -translate-x-1/2 place-items-center overflow-hidden rounded-full bg-[#B5E8C4] ring-[3px] ring-[#B5E8C4]/40">
            <img
              src={portrait}
              alt=""
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="absolute left-1/2 top-[36%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[0.78rem] font-semibold tracking-tight text-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.25)] backdrop-blur-md">
            debbie
          </span>
        </div>

        <h1 className="max-w-[280px] text-center font-['Integral_CF',_sans-serif] text-[clamp(1.85rem,7vw,2.35rem)] font-bold leading-[1.08] tracking-tight text-[#FFFFFF]">
          {title}
        </h1>
      </div>

      {/* White bottom sheet */}
      <div className="relative z-10 w-full shrink-0 rounded-t-[2.5rem] bg-[#FFFFFF] px-6 pb-0 pt-7 shadow-[0_-12px_40px_rgba(0,0,0,0.35)] sm:mx-auto sm:max-w-[420px] sm:rounded-[2.5rem] sm:mb-6">
        <p className="mb-6 text-center text-[0.88rem] text-[#8A8A8A]">
          {switchPrompt}{" "}
          <Link to={switchTo} className="font-bold text-[#111111]">
            {switchLabel}
          </Link>
        </p>

        <form onSubmit={onSubmit} className="relative pb-[5.5rem]">
          <div className="space-y-3">{children}</div>

          {showForgot && (
            <p className="mt-5 text-center text-[0.9rem] font-bold text-[#111111]">
              Forgot password?
            </p>
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-[#FEECEC] px-3 py-2 text-center text-sm text-[#8B1A0A]">
              {error}
            </p>
          )}

          {/* Curved black Sign In notch */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
            <div className="relative h-[88px] w-[210px]">
              <svg
                viewBox="0 0 210 88"
                className="absolute inset-0 h-full w-full"
                aria-hidden
              >
                <path
                  d="M0 88 C28 88 42 8 105 8 C168 8 182 88 210 88 Z"
                  fill="#000000"
                />
              </svg>
              <button
                type="submit"
                disabled={loading}
                className="pointer-events-auto absolute inset-x-0 bottom-3 top-[28px] font-semibold text-[#FFFFFF] disabled:opacity-60"
              >
                {loading ? loadingLabel ?? "Please wait…" : submitLabel}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PasswordField({
  name,
  autoComplete,
  showPassword,
  onToggle,
}: {
  name?: string;
  autoComplete: string;
  showPassword: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <input
        name={name ?? "password"}
        type={showPassword ? "text" : "password"}
        required
        minLength={8}
        autoComplete={autoComplete}
        placeholder="••••••••••"
        className={`${authFieldClass} pr-12`}
      />
      <button
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={onToggle}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
      >
        {showPassword ? (
          <EyeOffIcon />
        ) : (
          <EyeIcon />
        )}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.5 10.7a2.5 2.5 0 003.3 3.3M9.9 5.1A9.7 9.7 0 0112 5c6.5 0 10 7 10 7a16.6 16.6 0 01-3.2 4.2M6.1 6.3C3.7 7.9 2 12 2 12s3.5 7 10 7c1.3 0 2.5-.3 3.6-.7" />
    </svg>
  );
}
