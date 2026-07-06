import { COMPANY_INFO } from "@/lib/constants";

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

export function whatsAppUrl(phone: string, message?: string): string {
  const normalized = normalizeIndianPhone(phone);
  const base = `https://wa.me/${normalized}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function telUrl(phone: string): string {
  return `tel:${phone.startsWith("+") ? phone : `+${normalizeIndianPhone(phone)}`}`;
}

export function defaultWhatsAppGreeting(name: string): string {
  return `Hi ${name}, this is from NDM SK Technology. Thanks for your interest in our IT courses. Can I help you with free career counselling? WhatsApp ${COMPANY_INFO.contactWhatsApp}`;
}
