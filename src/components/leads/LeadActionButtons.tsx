"use client";

import { Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { defaultWhatsAppGreeting, telUrl, whatsAppUrl } from "@/lib/whatsapp";

export function LeadActionButtons({
  leadId,
  name,
  phone,
  compact,
}: {
  leadId: string;
  name: string;
  phone?: string | null;
  compact?: boolean;
}) {
  if (!phone) return null;

  async function logActivity(type: string) {
    try {
      await fetch(`/api/leads/${leadId}/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, message: type }),
      });
    } catch {
      // non-blocking
    }
  }

  return (
    <div className={`flex gap-1 ${compact ? "" : "mt-1"}`}>
      <Button
        size="sm"
        variant="outline"
        className="h-7 gap-1 px-2 text-[10px] border-green-500/30 text-green-300"
        onClick={(e) => {
          e.stopPropagation();
          logActivity("whatsapp_clicked");
          window.open(whatsAppUrl(phone, defaultWhatsAppGreeting(name)), "_blank");
        }}
      >
        <MessageCircle className="h-3 w-3" />
        WhatsApp
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-7 gap-1 px-2 text-[10px]"
        onClick={(e) => {
          e.stopPropagation();
          logActivity("call_clicked");
          window.location.href = telUrl(phone);
        }}
      >
        <Phone className="h-3 w-3" />
        Call
      </Button>
    </div>
  );
}
