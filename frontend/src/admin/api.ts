import type {
  AnalyticsSummary,
  AuthUser,
  PortfolioPayload,
  Project,
  SiteSettings,
} from "./shared/types";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "debbie_admin_token";

/** Prefer sessionStorage so tokens do not survive browser restarts (XSS window). */
function storage() {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

export function getToken() {
  const store = storage();
  if (!store) return null;
  // Migrate away from lingering localStorage tokens
  const legacy = localStorage.getItem(TOKEN_KEY);
  if (legacy) {
    store.setItem(TOKEN_KEY, legacy);
    localStorage.removeItem(TOKEN_KEY);
    return legacy;
  }
  return store.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  const store = storage();
  localStorage.removeItem(TOKEN_KEY);
  if (!store) return;
  if (token) store.setItem(TOKEN_KEY, token);
  else store.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const refreshSession = () =>
  request<{ accessToken: string }>("/auth/refresh", { method: "POST" });

export const registrationStatus = () =>
  request<{ open: boolean; bootstrap: boolean }>("/auth/registration-status");

export const login = (email: string, password: string) =>
  request<{ user: AuthUser; accessToken: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (payload: {
  name: string;
  email: string;
  password: string;
}) =>
  request<{ user: AuthUser; accessToken: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const logout = () =>
  request<{ ok: boolean }>("/auth/logout", { method: "POST" });

export const me = () => request<{ user: AuthUser }>("/auth/me");

export const changePassword = (currentPassword: string, newPassword: string) =>
  request<{ ok: boolean }>("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

export const fetchAdminPortfolio = () =>
  request<PortfolioPayload>("/admin/portfolio");

export const updateSettings = (payload: Partial<SiteSettings>) =>
  request<SiteSettings>("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const replaceProofPoints = (items: unknown[]) =>
  request("/admin/proof-points", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const replaceExperience = (items: unknown[]) =>
  request("/admin/experience", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const replaceLeadership = (items: unknown[]) =>
  request("/admin/leadership", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const replaceCapabilities = (items: unknown[]) =>
  request("/admin/capabilities", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const replaceNavigation = (items: unknown[]) =>
  request("/admin/navigation", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const createProject = (payload: Partial<Project>) =>
  request<Project>("/admin/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateProject = (id: string, payload: Partial<Project>) =>
  request<Project>(`/admin/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const deleteProject = (id: string) =>
  request(`/admin/projects/${id}`, { method: "DELETE" });

export const fetchAnalytics = () =>
  request<AnalyticsSummary>("/analytics/summary");

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  whatsappSent: boolean;
  createdAt: string;
};

export const fetchMessages = () =>
  request<{ messages: ContactMessage[] }>("/admin/messages");

export const markMessageRead = (id: string) =>
  request<ContactMessage>(`/admin/messages/${id}/read`, { method: "PATCH" });

export const markAllMessagesRead = () =>
  request<{ ok: boolean }>("/admin/messages/read-all", { method: "PATCH" });

export const deleteMessage = (id: string) =>
  request<{ ok: boolean }>(`/admin/messages/${id}`, { method: "DELETE" });

export const fetchMediaAssets = () =>
  request<{
    assets: Array<{
      id: string;
      url: string;
      originalName: string;
      mimeType: string;
      size: number;
      createdAt?: string;
    }>;
  }>("/media");

export const deleteMediaAsset = (id: string) =>
  request<{ ok: boolean }>(`/media/${id}`, { method: "DELETE" });

export const fetchAuditLog = () =>
  request<{
    logs: Array<{
      id: string;
      userId?: string;
      action: string;
      entity: string;
      entityId?: string;
      metaJson?: string | null;
      createdAt?: string;
    }>;
  }>("/admin/audit");

export const UPLOADTHING_URL =
  import.meta.env.VITE_UPLOADTHING_URL ||
  `${API_URL.replace(/\/api$/, "")}/api/uploadthing`;
