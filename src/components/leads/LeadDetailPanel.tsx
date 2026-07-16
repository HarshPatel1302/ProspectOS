"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ScoreBadge } from "@/components/leads/ScoreBadge";
import { SourceBadge } from "@/components/leads/SourceBadge";
import { LeadActionButtons } from "@/components/leads/LeadActionButtons";
import { IntentSignalBadge } from "@/components/leads/IntentSignalBadge";
import { getLeadTierLabel, getLeadTier, shouldCallLead } from "@/lib/lead-tier";
import { OutreachTab } from "@/components/leads/OutreachTab";
import { CallScriptTab } from "@/components/leads/CallScriptTab";
import { FollowUpTimeline } from "@/components/leads/FollowUpTimeline";
import { formatDate } from "@/lib/utils";
import { PIPELINE_STAGES } from "@/lib/constants";
import { toast } from "sonner";

type LeadDetail = {
  id: string;
  name: string;
  title?: string | null;
  company?: string | null;
  college?: string | null;
  email?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  website?: string | null;
  industry?: string | null;
  educationStream?: string | null;
  currentStatus?: string | null;
  whatTheyAreLookingFor?: string | null;
  location?: string | null;
  source: string;
  sourceUrl?: string | null;
  dataConfidence: number;
  aiScore?: number | null;
  aiScoreReason?: string | null;
  scoreBreakdownJson?: Record<string, number> | null;
  buyingIntentSignalsJson?: Array<{ label: string; evidence: string; confidence: number }> | null;
  pipelineStage: string;
  notes?: string | null;
  courseMatch?: { name: string } | null;
  signals?: Array<{ label: string; evidence: string; confidence: number }>;
  outreachMessages?: Array<{
    id: string;
    channel: string;
    variantNumber: number;
    subject?: string | null;
    body: string;
    status: string;
  }>;
  followUpTasks?: Array<{
    id: string;
    title: string;
    description: string;
    dueAt: string;
    status: string;
    channel: string;
  }>;
  activities?: Array<{ type: string; message: string; createdAt: string }>;
};

export function LeadDetailPanel({
  leadId,
  onClose,
  onUpdated,
}: {
  leadId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}) {
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [notes, setNotes] = useState("");
  const [callNotes, setCallNotes] = useState("");
  const [remarks, setRemarks] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [pipelineStage, setPipelineStage] = useState("");
  const [loadingOutreach, setLoadingOutreach] = useState(false);
  const [loadingScript, setLoadingScript] = useState(false);
  const [callScript, setCallScript] = useState<any>(null);

  useEffect(() => {
    if (!leadId) {
      setLead(null);
      return;
    }
    fetch(`/api/leads/${leadId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.lead) {
          toast.error("Failed to load lead");
          return;
        }
        setLead(d.lead);
        setNotes(d.lead.notes || "");
        setCallNotes(d.lead.callNotes || "");
        setRemarks(d.lead.remarks || "");
        setNextFollowUpAt(d.lead.nextFollowUpAt ? d.lead.nextFollowUpAt.slice(0, 10) : "");
        setPipelineStage(d.lead.pipelineStage);
        setCallScript(null);
      })
      .catch(() => toast.error("Failed to load lead"));
  }, [leadId]);

  if (!leadId || !lead) return null;

  async function saveLeadFields() {
    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notes,
        callNotes,
        remarks,
        pipelineStage,
        nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : null,
      }),
    });
    toast.success("Lead updated");
    onUpdated?.();
  }

  async function generateCallScript() {
    setLoadingScript(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/call-script`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCallScript(data.script);
      toast.success("Call script generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate call script");
    } finally {
      setLoadingScript(false);
    }
  }

  async function saveNotes() {
    await saveLeadFields();
  }

  async function generateOutreach() {
    setLoadingOutreach(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/outreach`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const refreshed = await fetch(`/api/leads/${leadId}`).then((r) => r.json());
      setLead(refreshed.lead);
      toast.success("Outreach drafts generated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate outreach");
    } finally {
      setLoadingOutreach(false);
    }
  }

  async function markTaskDone(taskId: string) {
    await fetch(`/api/followups/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    await refreshLead();
  }

  async function skipTask(taskId: string) {
    await fetch(`/api/followups/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "skipped" }),
    });
    await refreshLead();
  }

  async function rescheduleTask(taskId: string, dueAt: string) {
    await fetch(`/api/followups/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dueAt: new Date(dueAt).toISOString() }),
    });
    await refreshLead();
  }

  async function addCallNotes(notesText: string) {
    const merged = (callNotes ? `${callNotes}\n` : "") + notesText;
    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callNotes: merged }),
    });
    setCallNotes(merged);
    await refreshLead();
    toast.success("Call notes saved");
  }

  async function refreshLead() {
    const refreshed = await fetch(`/api/leads/${leadId}`).then((r) => r.json());
    setLead(refreshed.lead);
    onUpdated?.();
  }

  const breakdown = lead.scoreBreakdownJson || {};
  const signals = lead.signals?.length
    ? lead.signals
    : lead.buyingIntentSignalsJson || [];

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-full max-w-[480px] overflow-y-auto border-l border-white/10 bg-[#141b2d] shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#141b2d] px-4 py-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold">{lead.name}</h2>
          <p className="text-xs text-muted-foreground">{lead.location}</p>
          <div className="flex flex-wrap items-center gap-2">
            <ScoreBadge score={lead.aiScore} showTier />
            <SourceBadge source={lead.source} />
          </div>
          {shouldCallLead(lead.aiScore, !!lead.phone) && (
            <p className="text-[10px] font-medium text-red-300">
              Should I call? Yes — hot lead with phone
            </p>
          )}
          {!shouldCallLead(lead.aiScore, !!lead.phone) && lead.aiScore != null && (
            <p className="text-[10px] text-muted-foreground">
              Tier: {getLeadTierLabel(getLeadTier(lead.aiScore))}
              {!lead.phone ? " · No phone on file" : ""}
            </p>
          )}
          <LeadActionButtons leadId={lead.id} name={lead.name} phone={lead.phone} />
        </div>
        <Button size="icon" variant="ghost" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-4">
        <Tabs defaultValue="overview">
          <TabsList className="w-full flex-wrap h-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="signals">Signals</TabsTrigger>
            <TabsTrigger value="score">AI Score</TabsTrigger>
            <TabsTrigger value="outreach">Outreach</TabsTrigger>
            <TabsTrigger value="followups">Follow-ups</TabsTrigger>
            <TabsTrigger value="callscript">Call Script</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-3 text-xs">
            <Field label="Title" value={lead.title} />
            <Field label="College" value={lead.college} />
            <Field label="Email" value={lead.email} />
            <Field label="Phone" value={lead.phone} />
            <Field label="LinkedIn" value={lead.linkedinUrl} />
            <Field label="Looking For" value={lead.whatTheyAreLookingFor} />
            <Field label="Course Match" value={lead.courseMatch?.name} />
            <div>
              <label className="text-muted-foreground">Pipeline Stage</label>
              <select
                value={pipelineStage}
                onChange={(e) => setPipelineStage(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-white/10 bg-[#0f1525] px-3 text-xs"
              >
                {PIPELINE_STAGES.map((stage) => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>
            <Field label="Source URL" value={lead.sourceUrl} />
            <Field label="Data Confidence" value={`${lead.dataConfidence}/100`} />
            <div>
              <label className="text-muted-foreground">Next follow-up</label>
              <input
                type="date"
                value={nextFollowUpAt}
                onChange={(e) => setNextFollowUpAt(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-white/10 bg-[#0f1525] px-3 text-xs"
              />
            </div>
            <div>
              <label className="text-muted-foreground">Call notes</label>
              <Textarea value={callNotes} onChange={(e) => setCallNotes(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-muted-foreground">Remarks</label>
              <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-muted-foreground">Notes</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1" />
              <Button size="sm" className="mt-2" onClick={saveLeadFields}>Save Changes</Button>
            </div>
          </TabsContent>

          <TabsContent value="signals" className="space-y-2">
            {signals.map((s, i) => (
              <div key={i} className="rounded-lg border border-white/10 p-3">
                <IntentSignalBadge label={s.label} />
                <p className="mt-2 text-xs text-muted-foreground">{s.evidence}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="score" className="space-y-3">
            <div className="flex items-center gap-3">
              <ScoreBadge score={lead.aiScore} className="text-sm px-3 py-1" />
              <p className="text-xs">{lead.aiScoreReason}</p>
            </div>
            {Object.entries(breakdown).map(([key, value]) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-xs capitalize">
                  <span>{key.replace(/_/g, " ")}</span>
                  <span>{value}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${(value / 30) * 100}%` }} />
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="outreach">
            <OutreachTab
              leadId={lead.id}
              messages={lead.outreachMessages || []}
              onGenerate={generateOutreach}
              loading={loadingOutreach}
            />
          </TabsContent>

          <TabsContent value="followups">
            <FollowUpTimeline
              tasks={lead.followUpTasks || []}
              onMarkDone={markTaskDone}
              onSkip={skipTask}
              onReschedule={rescheduleTask}
              onAddCallNotes={addCallNotes}
              showLeadInfo={false}
            />
          </TabsContent>

          <TabsContent value="callscript">
            <CallScriptTab
              script={callScript}
              onGenerate={generateCallScript}
              loading={loadingScript}
            />
          </TabsContent>

          <TabsContent value="activity" className="space-y-2">
            {(lead.activities || []).map((a, i) => (
              <div key={i} className="rounded border border-white/10 p-2 text-xs">
                <div className="font-medium">{a.type}</div>
                <div className="text-muted-foreground">{a.message}</div>
                <div className="mt-1 text-[10px] text-muted-foreground">{formatDate(a.createdAt)}</div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </aside>
  );
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div>{value || "—"}</div>
    </div>
  );
}
