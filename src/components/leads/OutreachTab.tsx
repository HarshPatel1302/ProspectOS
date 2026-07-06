"use client";

import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copyToClipboard } from "@/lib/utils";

type Message = {
  id: string;
  channel: string;
  variantNumber: number;
  subject?: string | null;
  body: string;
  status: string;
};

export function OutreachTab({
  leadId,
  messages,
  onGenerate,
  loading,
}: {
  leadId: string;
  messages: Message[];
  onGenerate: () => void;
  loading?: boolean;
}) {
  const grouped = {
    email: messages.filter((m) => m.channel === "email"),
    whatsapp: messages.filter((m) => m.channel === "whatsapp"),
    linkedin: messages.filter((m) => m.channel === "linkedin"),
  };

  async function logCopy(channel: string, variant: number) {
    try {
      await fetch(`/api/leads/${leadId}/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "outreach_copied",
          message: `Copied ${channel} variant ${variant}`,
        }),
      });
    } catch {
      // non-blocking
    }
  }

  async function handleCopy(text: string, channel: string, variant: number) {
    const ok = await copyToClipboard(text);
    if (ok) {
      toast.success("Copied to clipboard");
      void logCopy(channel, variant);
    } else {
      toast.error("Copy failed");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Copy-ready drafts only. WhatsApp/LinkedIn are never auto-sent.
        </p>
        <Button size="sm" onClick={onGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate Outreach"}
        </Button>
      </div>

      {(["email", "whatsapp", "linkedin"] as const).map((channel) => (
        <div key={channel} className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {channel}
          </h4>
          {grouped[channel].length === 0 ? (
            <p className="text-xs text-muted-foreground">No drafts yet.</p>
          ) : (
            grouped[channel].map((msg) => (
              <Card key={msg.id}>
                <CardHeader className="flex flex-row items-center justify-between py-2">
                  <CardTitle className="text-xs">Variant {msg.variantNumber}</CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleCopy(
                        msg.subject ? `Subject: ${msg.subject}\n\n${msg.body}` : msg.body,
                        channel,
                        msg.variantNumber
                      )
                    }
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </Button>
                </CardHeader>
                <CardContent className="space-y-2 pb-3">
                  {msg.subject && (
                    <p className="text-xs font-medium text-blue-300">Subject: {msg.subject}</p>
                  )}
                  <pre className="whitespace-pre-wrap text-xs text-muted-foreground">{msg.body}</pre>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ))}
    </div>
  );
}
