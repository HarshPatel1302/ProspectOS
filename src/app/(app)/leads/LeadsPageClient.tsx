"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { LeadTable } from "@/components/leads/LeadTable";
import { LeadDetailPanel } from "@/components/leads/LeadDetailPanel";
import { AddLeadDialog } from "@/components/leads/AddLeadDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState } from "@/components/shared/LoadingState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PIPELINE_STAGES } from "@/lib/constants";
import { TALLY_FORM_URL } from "@/lib/constants/quick-replies";

export default function LeadsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedId = searchParams.get("selected");
  const [scoreTier, setScoreTier] = useState(searchParams.get("scoreTier") || "");
  const [pipelineStage, setPipelineStage] = useState(searchParams.get("pipelineStage") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const leadListId = searchParams.get("leadListId");
  const queryString = [
    scoreTier && `scoreTier=${encodeURIComponent(scoreTier)}`,
    pipelineStage && `pipelineStage=${encodeURIComponent(pipelineStage)}`,
    search && `search=${encodeURIComponent(search)}`,
    leadListId && `leadListId=${encodeURIComponent(leadListId)}`,
  ]
    .filter(Boolean)
    .join("&");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leads?${queryString}`)
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .finally(() => setLoading(false));
  }, [queryString]);

  function selectLead(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("selected", id);
    router.push(`/leads?${params.toString()}`);
  }

  function closePanel() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("selected");
    router.push(`/leads?${params.toString()}`);
  }

  function refreshLeads() {
    setLoading(true);
    fetch(`/api/leads?${queryString}`)
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .finally(() => setLoading(false));
  }

  return (
    <div className="space-y-4">
      <AddLeadDialog onCreated={refreshLeads} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold">Leads</h1>
          <p className="text-xs text-muted-foreground">{leads.length} real students</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-52"
          />
          <select
            value={scoreTier}
            onChange={(e) => setScoreTier(e.target.value)}
            className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-3 text-xs"
          >
            <option value="">All scores</option>
            <option value="hot">Hot 8-10</option>
            <option value="warm">Warm 5-7</option>
            <option value="cold">Cold 1-4</option>
          </select>
          <select
            value={pipelineStage}
            onChange={(e) => setPipelineStage(e.target.value)}
            className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-3 text-xs"
          >
            <option value="">All stages</option>
            {PIPELINE_STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState rows={10} />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="Share your Tally form, import a CSV spreadsheet, or add leads manually from WhatsApp and calls."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" variant="outline" asChild>
                <Link href={TALLY_FORM_URL} target="_blank">Open Tally form</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/settings">Copy form link</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <LeadTable leads={leads} selectedId={selectedId} onSelect={selectLead} />
      )}

      <LeadDetailPanel leadId={selectedId} onClose={closePanel} />
    </div>
  );
}
