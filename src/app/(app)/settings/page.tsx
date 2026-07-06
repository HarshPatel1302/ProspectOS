"use client";

import { useEffect, useState } from "react";
import { LoadingState } from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PIPELINE_STAGES } from "@/lib/constants";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/utils";
import { CheckCircle2, ChevronDown, Circle } from "lucide-react";

export default function SettingsPage() {
  const [integrations, setIntegrations] = useState<any>(null);
  const [suppressions, setSuppressions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLater, setShowLater] = useState(false);
  const [form, setForm] = useState({ email: "", phone: "", reason: "" });

  useEffect(() => {
    Promise.all([
      fetch("/api/settings/integrations").then((r) => r.json()),
      fetch("/api/settings/suppression").then((r) => r.json()),
    ])
      .then(([i, s]) => {
        setIntegrations(i);
        setSuppressions(s.suppressions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function addSuppression() {
    const res = await fetch("/api/settings/suppression", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error);
    setSuppressions((prev) => [data.suppression, ...prev]);
    setForm({ email: "", phone: "", reason: "" });
    toast.success("Added to suppression list");
  }

  if (loading) return <LoadingState rows={8} />;

  const connected = integrations?.connected || {};
  const recommended = integrations?.recommended || {};
  const comingLater = integrations?.comingLater || {};

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Settings</h1>
        <p className="text-xs text-muted-foreground">
          NDM SK Technology · WhatsApp {integrations?.company?.contactWhatsApp}
        </p>
      </div>

      <Card className="border-emerald-500/20">
        <CardHeader>
          <CardTitle className="text-emerald-300">Connected and working</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <StatusRow label="Tally Form Webhook" ok={connected.tally?.configured} />
          <StatusRow label="PostgreSQL Database (Neon)" ok={connected.database?.configured} />
          <div className="pt-2 text-muted-foreground">
            Lead sources: {integrations?.leadSources?.join(" · ")}
          </div>
        </CardContent>
      </Card>

      <Card className="border-blue-500/20">
        <CardHeader>
          <CardTitle>Recommended: Claude AI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <StatusRow label="Claude AI scoring and outreach" ok={recommended.claude?.configured} />
          {!recommended.claude?.configured && (
            <ol className="list-decimal space-y-1 pl-4">
              <li>Create API key at console.anthropic.com</li>
              <li>Add <code className="text-foreground">ANTHROPIC_API_KEY</code> in Vercel env vars</li>
              <li>Redeploy ProspectOS</li>
            </ol>
          )}
        </CardContent>
      </Card>

      {integrations?.tally && (
        <Card>
          <CardHeader>
            <CardTitle>Tally webhook</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <div className="mb-1 font-medium">Webhook URL (paste in Tally → Integrations → Webhooks)</div>
              <div className="flex gap-2">
                <code className="flex-1 rounded border border-white/10 bg-[#0f1525] px-3 py-2 text-[11px] break-all">
                  {integrations.tally.webhookUrl}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const ok = await copyToClipboard(integrations.tally.webhookUrl);
                    if (ok) toast.success("Webhook URL copied");
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
            <div>
              <div className="mb-1 font-medium">Public form link (share on WhatsApp / Instagram)</div>
              <div className="flex gap-2">
                <code className="flex-1 rounded border border-white/10 bg-[#0f1525] px-3 py-2 text-[11px] break-all">
                  {integrations.tally.formUrl}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const ok = await copyToClipboard(integrations.tally.formUrl);
                    if (ok) toast.success("Form link copied");
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>WhatsApp status and Instagram — quick copy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <p className="text-muted-foreground mb-2">
            Paste these when posting status or replying to DMs. Best path: send the Tally link so leads auto-import.
          </p>
          {integrations?.quickReplies?.map((t: { id: string; label: string; text: string }) => (
            <div key={t.id} className="rounded border border-white/10 p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium">{t.label}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const ok = await copyToClipboard(t.text);
                    if (ok) toast.success("Copied");
                  }}
                >
                  Copy
                </Button>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap">{t.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <button
            type="button"
            className="flex w-full items-center justify-between text-left"
            onClick={() => setShowLater(!showLater)}
          >
            <CardTitle>Coming later (Phase 2+)</CardTitle>
            <ChevronDown className={`h-4 w-4 transition-transform ${showLater ? "rotate-180" : ""}`} />
          </button>
        </CardHeader>
        {showLater && (
          <CardContent className="grid gap-2 md:grid-cols-2 text-xs">
            {Object.entries(comingLater).map(([key, val]: [string, any]) => (
              <div key={key} className="flex items-center justify-between rounded border border-white/10 px-3 py-2">
                <span>{val.label}</span>
                <Badge variant="outline" className="text-muted-foreground">
                  Not configured
                </Badge>
              </div>
            ))}
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pipeline stages</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {PIPELINE_STAGES.map((stage) => (
            <span key={stage} className="rounded-full border border-white/10 px-3 py-1 text-xs">
              {stage}
            </span>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Suppression list (DNC / opt-out)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-3">
            <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <Button size="sm" onClick={addSuppression}>Add to suppression list</Button>
          <div className="space-y-1 text-xs">
            {suppressions.map((s) => (
              <div key={s.id} className="rounded border border-white/10 px-3 py-2">
                {s.email || s.phone || s.linkedinUrl} — {s.reason}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusRow({ label, ok }: { label: string; ok?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {ok ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
      ) : (
        <Circle className="h-4 w-4 text-amber-400" />
      )}
      <span>{label}</span>
      <Badge variant="outline" className={ok ? "border-emerald-500/40 text-emerald-300" : "border-amber-500/40 text-amber-300"}>
        {ok ? "Connected" : "Setup needed"}
      </Badge>
    </div>
  );
}
