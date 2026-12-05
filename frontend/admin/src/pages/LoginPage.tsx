import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AuthShell,
  PasswordField,
  authFieldClass,
} from "../components/AuthShell";
import { login, setToken } from "../lib/api";

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
      switchPrompt="You don't have an account yet?"
      switchLabel="Sign Up"
      switchTo="/admin/register"
      submitLabel="Sign In"
      loadingLabel="Signing in…"
      loading={loading}
      error={error}
      showForgot
      onSubmit={onSubmit}
    >
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@brand.com"
        className={authFieldClass}
      />
      <PasswordField
        autoComplete="current-password"
        showPassword={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
      />
    </AuthShell>
  );
}
