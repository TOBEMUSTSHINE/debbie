import { config } from "../config.js";

function toE164Nigeria(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppDeepLink(params: {
  to: string;
  name: string;
  email: string;
  message: string;
}) {
  const phone = toE164Nigeria(params.to);
  const text = `New portfolio enquiry\n\nName: ${params.name}\nEmail: ${params.email}\n\n${params.message}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function resolveAdminWhatsApp(fallbackFromSettings?: string | null) {
  return config.whatsappAdminTo || fallbackFromSettings || "";
}
