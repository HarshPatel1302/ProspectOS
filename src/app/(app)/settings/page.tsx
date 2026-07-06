"use client";

import { useEffect, useState } from "react";
import { ProviderStatusCard } from "@/components/settings/ProviderStatusCard";
import { LoadingState } from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PIPELINE_STAGES } from "@/lib/constants";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/utils";

export default function SettingsPage() {
  const [providers, setProviders] = useState<Record<string, any>>({});
  const [suppressions, setSuppressions] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ email: "", phone: "", reason: "" });

  useEffect(() => {
    Promise.all([
      fetch("/api/settings/providers").then((r) => r.json()),
      fetch("/api/settings/suppression").then((r) => r.json()),
      fetch("/api/settings/integrations").then((r) => r.json()),
    ])
      .then(([p, s, i]) => {
        setProviders(p.providers || {});
        setSuppressions(s.suppressions || []);
        setIntegrations(i);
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

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Settings</h1>
        <p className="text-xs text-muted-foreground">Provider keys, limits, and suppression list</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries(providers).map(([key, value]) => (
          <ProviderStatusCard key={key} name={key} provider={value} />
        ))}
      </div>

      {integrations?.tally && (
        <Card>
          <CardHeader>
            <CardTitle>Tally Form Auto-Import (Real Leads)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p className="text-muted-foreground">
              When someone submits your Tally form, the lead is automatically saved, scored, and appears in Leads.
            </p>
            <div>
              <div className="mb-1 font-medium text-foreground">Webhook URL (paste in Tally)</div>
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
            <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
              {integrations.tally.setupSteps.map((step: string) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-200">
              {integrations.tally.localDevNote}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>CRM Pipeline Stages</CardTitle>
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
          <CardTitle>Suppression List (DNC / Opt-out)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-3">
            <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <Button size="sm" onClick={addSuppression}>Add to Suppression List</Button>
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
