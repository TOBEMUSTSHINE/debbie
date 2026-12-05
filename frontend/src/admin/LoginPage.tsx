import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthShell, PasswordField } from "./AuthShell";
import { login, registrationStatus, setToken } from "./api";

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);

  useEffect(() => {
    registrationStatus()
      .then((s) => setRegistrationOpen(s.open))
      .catch(() => setRegistrationOpen(false));
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const result = await login(
        String(form.get("email")),
        String(form.get("password"))
      );
      setToken(result.accessToken);
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Let's get you signed in!"
      switchPrompt={
        registrationOpen
          ? "You don't have an account yet?"
          : "Admin access is invite-only."
      }
      switchLabel={registrationOpen ? "Sign Up" : "Home"}
      switchTo={registrationOpen ? "/admin/register" : "/"}
      submitLabel="Sign In"
      loadingLabel="Signing in…"
      loading={loading}
      error={error}
      showForgot
      onSubmit={onSubmit}
    >
      <input
        className="auth-input"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@brand.com"
      />
      <PasswordField
        autoComplete="current-password"
        showPassword={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
      />
    </AuthShell>
  );
}
