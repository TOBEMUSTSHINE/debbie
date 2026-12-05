import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AuthShell,
  PasswordField,
  authFieldClass,
} from "../components/AuthShell";
import { register, setToken } from "../lib/api";

export function RegisterPage() {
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
      const result = await register({
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        password: String(form.get("password") || ""),
      });
      setToken(result.accessToken);
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Let's get you set up!"
      switchPrompt="Already have an account?"
      switchLabel="Sign In"
      switchTo="/admin/login"
      submitLabel="Sign Up"
      loadingLabel="Creating…"
      loading={loading}
      error={error}
      onSubmit={onSubmit}
    >
      <input
        name="name"
        type="text"
        required
        minLength={2}
        autoComplete="name"
        placeholder="Full name"
        className={authFieldClass}
      />
      <input
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@brand.com"
        className={authFieldClass}
      />
      <PasswordField
        autoComplete="new-password"
        showPassword={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
      />
    </AuthShell>
  );
}
