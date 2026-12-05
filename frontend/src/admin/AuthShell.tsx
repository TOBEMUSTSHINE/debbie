import type { FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import portrait from "./debbie-portrait.jpg";
import "./auth.css";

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
    <div className="auth-screen">
      <div className="auth-bokeh" aria-hidden>
        <span className="d1" />
        <span className="d2" />
        <span className="d3" />
        <span className="d4" />
        <span className="d5" />
        <span className="d6" />
        <span className="d7" />
      </div>

      <div className="auth-hero">
        <div className="auth-avatars">
          <span className="auth-avatar a1">
            <img src={portrait} alt="" />
          </span>
          <span className="auth-avatar a2">
            <img src={portrait} alt="" />
          </span>
          <span className="auth-avatar a3">
            <img src={portrait} alt="" />
          </span>
          <span className="auth-badge">debbie</span>
        </div>
        <h1 className="auth-title">{title}</h1>
      </div>

      <div className="auth-sheet">
        <p className="auth-switch">
          {switchPrompt}{" "}
          <Link to={switchTo}>{switchLabel}</Link>
        </p>

        <form className="auth-form" onSubmit={onSubmit}>
          <div className="auth-fields">{children}</div>

          {showForgot && <p className="auth-forgot">Forgot password?</p>}

          {error && <p className="auth-error">{error}</p>}

          <div className="auth-cta-wrap">
            <div className="auth-cta">
              <svg viewBox="0 0 210 88" aria-hidden>
                <path
                  d="M0 88 C28 88 42 8 105 8 C168 8 182 88 210 88 Z"
                  fill="#000000"
                />
              </svg>
              <button type="submit" disabled={loading}>
                {loading ? loadingLabel ?? "Please wait…" : submitLabel}
              </button>
            </div>
          </div>

          <Link to="/" className="auth-home">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back to home
          </Link>
        </form>
      </div>
    </div>
  );
}

export function PasswordField({
  name = "password",
  autoComplete,
  showPassword,
  onToggle,
  minLength = 8,
}: {
  name?: string;
  autoComplete: string;
  showPassword: boolean;
  onToggle: () => void;
  minLength?: number;
}) {
  return (
    <div className="auth-password-wrap">
      <input
        className="auth-input"
        name={name}
        type={showPassword ? "text" : "password"}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder="••••••••••"
      />
      <button
        type="button"
        className="auth-eye"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={onToggle}
      >
        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3l18 18M10.5 10.7a2.5 2.5 0 003.3 3.3M9.9 5.1A9.7 9.7 0 0112 5c6.5 0 10 7 10 7a16.6 16.6 0 01-3.2 4.2M6.1 6.3C3.7 7.9 2 12 2 12s3.5 7 10 7c1.3 0 2.5-.3 3.6-.7"
      />
    </svg>
  );
}
