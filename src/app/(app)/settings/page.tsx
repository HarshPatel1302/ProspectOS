"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoadingState } from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FOLLOW_UP_SEQUENCE } from "@/lib/followups/sequence";
import { TALLY_FIELD_SETUP } from "@/lib/constants/form-options";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/utils";
import { CheckCircle2, ChevronDown, Circle, ExternalLink } from "lucide-react";

export default function SettingsPage() {
  const [data, setData] = useState<any>(null);
  const [suppressions, setSuppressions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [form, setForm] = useState({ email: "", phone: "", reason: "" });

  useEffect(() => {
    Promise.all([
      fetch("/api/settings/integrations").then((r) => r.json()),
      fetch("/api/settings/suppression").then((r) => r.json()),
    ])
      .then(([i, s]) => {
        setData(i);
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
    const d = await res.json();
    if (!res.ok) return toast.error(d.error);
    setSuppressions((prev) => [d.suppression, ...prev]);
    setForm({ email: "", phone: "", reason: "" });
    toast.success("Added to suppression list");
  }

  async function hideProvider(id: string, hidden: boolean) {
    await fetch("/api/settings/integrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hiddenProvider: id, hidden }),
    });
    toast.success(hidden ? "Provider hidden" : "Provider visible");
    const refreshed = await fetch("/api/settings/integrations").then((r) => r.json());
    setData(refreshed);
  }

  if (loading) return <LoadingState rows={8} />;
  const s = data?.sections || {};

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-lg font-semibold">Workspace Settings</h1>
        <p className="text-xs text-muted-foreground">
          Manage CRM, imports, AI scoring, follow-ups, and optional integrations.
        </p>
      </div>

      {/* General */}
      <Section title="General">
        {s.general?.manualLeadModeActive && (
          <Card className="border-blue-500/20 bg-blue-500/5 mb-3">
            <CardContent className="py-3 text-xs text-blue-200">
              {s.general.manualLeadModeMessage}
            </CardContent>
          </Card>
        )}
        <StatusRow label="Database (Neon)" ok={data?.database?.configured} />
        <p className="text-xs text-muted-foreground pt-1">
          {s.general?.workspaceName} · WhatsApp {s.general?.contactWhatsApp}
        </p>
      </Section>

      {/* CRM */}
      <Section title="CRM">
        <p className="text-xs text-muted-foreground mb-2">
          Default assignee: {s.crm?.defaultAssignee} · Target cities: {s.crm?.targetCities?.join(", ")}
        </p>
        <div className="flex flex-wrap gap-1">
          {s.crm?.pipelineStages?.map((stage: string) => (
            <Badge key={stage} variant="outline" className="text-[10px]">{stage}</Badge>
          ))}
        </div>
      </Section>

      {/* Lead Import */}
      <Section title="Lead Import">
        <div className="space-y-2 text-xs">
          <Button size="sm" asChild><Link href="/import">Open Import page</Link></Button>
          <Button size="sm" variant="outline" asChild>
            <a href={s.leadImport?.sampleCsvUrl}>Download sample CSV</a>
          </Button>
          {s.leadImport?.tally && (
            <Card className="mt-2 border-emerald-500/20">
              <CardHeader className="py-2"><CardTitle className="text-xs text-emerald-300">Lead Form Webhook</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-[11px]">
                <p className="text-muted-foreground">When students submit your form, leads auto-import to CRM.</p>
                <CopyField label="Webhook URL" value={s.leadImport.tally.webhookUrl} />
                <CopyField label="Form link" value={s.leadImport.tally.formUrl} />
                <div className="mt-3 rounded border border-white/10 p-2">
                  <p className="mb-2 font-medium text-foreground">Tally dropdown fields (use these exact options)</p>
                  <ul className="space-y-1 text-[10px] text-muted-foreground">
                    {TALLY_FIELD_SETUP.map((f) => {
                      const opts = "options" in f && Array.isArray(f.options) ? f.options : null;
                      return (
                      <li key={f.field}>
                        <span className="text-foreground">{f.field}</span> — {f.type}
                        {opts && (
                          <span className="block pl-2 opacity-80">
                            {opts.slice(0, 5).join(", ")}
                            {opts.length > 5 ? ` +${opts.length - 5} more` : ""}
                          </span>
                        )}
                      </li>
                    );})}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </Section>

      {/* AI Scoring */}
      <Section title="AI Scoring">
        <ProviderCard
          name="Google Gemini AI"
          description="Primary AI for scoring, outreach drafts, and call scripts."
          configured={s.aiScoring?.gemini?.configured}
          pricingNote="Free tier at aistudio.google.com"
          setupSteps={s.aiScoring?.gemini?.setupSteps}
        />
        {data?.sections?.advancedIntegrations?.find((p: any) => p.id === "claude" && p.configured) && (
          <p className="text-[10px] text-muted-foreground mt-2">Claude AI also connected (advanced).</p>
        )}
      </Section>

      {/* Follow-up Automation */}
      <Section title="Follow-up Automation">
        <p className="text-xs text-muted-foreground mb-2">Automatic sequence created on each new lead:</p>
        <div className="space-y-1">
          {FOLLOW_UP_SEQUENCE.map((step) => (
            <div key={step.day} className="rounded border border-white/10 px-3 py-2 text-xs">
              <span className="font-medium">{step.title}</span>
              <span className="text-muted-foreground"> — {step.description}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Advanced Integrations */}
      <Section title="Advanced Integrations">
        <button
          type="button"
          className="flex w-full items-center justify-between text-xs text-muted-foreground mb-2"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          <span>Optional paid providers — expand only if you need them</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
        </button>
        {showAdvanced && (
          <div className="space-y-2">
            {(s.advancedIntegrations || []).map((p: any) => (
              <ProviderCard
                key={p.id}
                name={p.name}
                description={p.description}
                configured={p.configured}
                pricingNote={p.pricingNote}
                setupSteps={p.setupSteps}
                onHide={() => hideProvider(p.id, true)}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Compliance */}
      <Section title="Compliance / Suppression List">
        <ul className="mb-3 list-disc space-y-1 pl-4 text-[11px] text-muted-foreground">
          {(s.compliance?.rules || []).map((r: string) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <div className="grid gap-2 md:grid-cols-3">
          <Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </div>
        <Button size="sm" className="mt-2" onClick={addSuppression}>Add to suppression list</Button>
        <div className="mt-3 space-y-1 text-xs">
          {suppressions.map((x) => (
            <div key={x.id} className="rounded border border-white/10 px-3 py-2">
              {x.email || x.phone} — {x.reason}
            </div>
          ))}
        </div>
      </Section>

      {/* Quick copy templates */}
      <Section title="WhatsApp / Instagram quick copy">
        <div className="space-y-2">
          {data?.quickReplies?.map((t: { id: string; label: string; text: string }) => (
            <div key={t.id} className="rounded border border-white/10 p-3 text-xs">
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium">{t.label}</span>
                <Button size="sm" variant="outline" onClick={async () => {
                  if (await copyToClipboard(t.text)) toast.success("Copied");
                }}>Copy</Button>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap">{t.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="border-white/10 bg-[#0f1525]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function StatusRow({ label, ok }: { label: string; ok?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
      <span>{label}</span>
      <Badge variant="outline" className={ok ? "border-emerald-500/40 text-emerald-300" : "text-muted-foreground"}>
        {ok ? "Connected" : "Not connected"}
      </Badge>
    </div>
  );
}

function ProviderCard({
  name, description, configured, pricingNote, setupSteps, onHide,
}: {
  name: string; description: string; configured: boolean; pricingNote?: string;
  setupSteps?: string[]; onHide?: () => void;
}) {
  return (
    <div className="rounded-lg border border-white/10 p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-medium">{name}</div>
          <p className="text-muted-foreground mt-1">{description}</p>
          {pricingNote && <p className="text-[10px] text-amber-300/80 mt-1">{pricingNote}</p>}
        </div>
        <Badge variant="outline" className={configured ? "border-emerald-500/40 text-emerald-300" : "text-muted-foreground"}>
          {configured ? "Connected" : "Not connected"}
        </Badge>
      </div>
      {!configured && setupSteps && (
        <ol className="mt-2 list-decimal space-y-0.5 pl-4 text-[10px] text-muted-foreground">
          {setupSteps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant="outline" asChild>
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            <ExternalLink className="h-3 w-3" /> Setup docs
          </a>
        </Button>
        {onHide && (
          <Button size="sm" variant="ghost" onClick={onHide}>Hide</Button>
        )}
      </div>
    </div>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-1 font-medium">{label}</div>
      <div className="flex gap-2">
        <code className="flex-1 rounded border border-white/10 bg-[#0a0e1a] px-2 py-1 break-all">{value}</code>
        <Button size="sm" variant="outline" onClick={async () => {
          if (await copyToClipboard(value)) toast.success("Copied");
        }}>Copy</Button>
      </div>
    </div>
  );
}
