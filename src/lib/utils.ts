import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeEmail(email?: string | null): string | null {
  if (!email) return null;
  return email.trim().toLowerCase();
}

export function normalizePhone(phone?: string | null): string | null {
  if (!phone) return null;
  return phone.replace(/\D/g, "");
}

export function normalizeLinkedIn(url?: string | null): string | null {
  if (!url) return null;
  return url.trim().toLowerCase().replace(/\/$/, "");
}

export function normalizeNameLocation(name?: string, location?: string | null): string {
  return `${(name || "").trim().toLowerCase()}|${(location || "").trim().toLowerCase()}`;
}

export function getScoreTier(score?: number | null): "hot" | "warm" | "cold" {
  if (!score || score < 5) return "cold";
  if (score >= 8) return "hot";
  return "warm";
}

export function getScoreBadgeClass(score?: number | null): string {
  const tier = getScoreTier(score);
  if (tier === "hot") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
  if (tier === "warm") return "bg-amber-500/20 text-amber-400 border-amber-500/40";
  return "bg-red-500/20 text-red-400 border-red-500/40";
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date?: Date | string | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
