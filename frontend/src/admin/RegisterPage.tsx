import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthShell, PasswordField } from "./AuthShell";
import { register, setToken } from "./api";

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
        className="auth-input"
        name="name"
        type="text"
        required
        minLength={2}
        autoComplete="name"
        placeholder="Full name"
      />
      <input
        className="auth-input"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@brand.com"
      />
      <PasswordField
        autoComplete="new-password"
        showPassword={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
        minLength={10}
      />
      <p style={{ margin: "0.35rem 0 0", fontSize: "0.75rem", color: "#6b7280" }}>
        Use at least 10 characters with upper, lower, and a number.
      </p>
    </AuthShell>
  );
}
