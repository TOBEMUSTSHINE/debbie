import type { PortfolioPayload, Project } from "../shared/types";

const API_URL = import.meta.env.VITE_API_URL || "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const fetchPortfolio = () =>
  request<PortfolioPayload>("/portfolio");

export const fetchProject = (slug: string) =>
  request<Project>(`/projects/${slug}`);

export const submitContact = (payload: {
  name: string;
  email: string;
  message: string;
  honeypot?: string;
}) =>
  request<{
    ok: boolean;
    id?: string;
    whatsappSent?: boolean;
    whatsappUrl?: string | null;
  }>("/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
