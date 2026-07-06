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
import { PIPELINE_STAGES, TARGET_LOCATIONS } from "@/lib/constants";
import { LEAD_SOURCES } from "@/lib/constants";

export default function LeadsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedId = searchParams.get("selected");
  const [scoreTier, setScoreTier] = useState(searchParams.get("scoreTier") || "");
  const [pipelineStage, setPipelineStage] = useState(searchParams.get("pipelineStage") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [hasPhone, setHasPhone] = useState(searchParams.get("hasPhone") || "");
  const [hasEmail, setHasEmail] = useState(searchParams.get("hasEmail") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [source, setSource] = useState(searchParams.get("source") || "");
  const [followUpDue, setFollowUpDue] = useState(searchParams.get("followUpDue") || "");
  const [excludeDnc, setExcludeDnc] = useState(searchParams.get("excludeDnc") !== "false");
  const [sort, setSort] = useState(searchParams.get("sort") || "createdAt");
  const [dir, setDir] = useState(searchParams.get("dir") || "desc");

  const leadListId = searchParams.get("leadListId");
  const queryString = [
    scoreTier && `scoreTier=${encodeURIComponent(scoreTier)}`,
    pipelineStage && `pipelineStage=${encodeURIComponent(pipelineStage)}`,
    search && `search=${encodeURIComponent(search)}`,
    hasPhone && `hasPhone=${hasPhone}`,
    hasEmail && `hasEmail=${hasEmail}`,
    city && `city=${encodeURIComponent(city)}`,
    source && `source=${encodeURIComponent(source)}`,
    followUpDue && `followUpDue=${followUpDue}`,
    `excludeDnc=${excludeDnc}`,
    `sort=${sort}`,
    `dir=${dir}`,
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
          <p className="text-xs text-muted-foreground">{leads.length} students in CRM</p>
        </div>
        <Button size="sm" variant="outline" asChild>
          <Link href="/import">Import leads</Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-44"
        />
        <select value={scoreTier} onChange={(e) => setScoreTier(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">All scores</option>
          <option value="hot">Hot 8-10</option>
          <option value="warm">Warm 5-7</option>
          <option value="cold">Cold 1-4</option>
        </select>
        <select value={hasPhone} onChange={(e) => setHasPhone(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">Phone</option>
          <option value="true">Has phone</option>
        </select>
        <select value={hasEmail} onChange={(e) => setHasEmail(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">Email</option>
          <option value="true">Has email</option>
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">All cities</option>
          {TARGET_LOCATIONS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={pipelineStage} onChange={(e) => setPipelineStage(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">Pipeline</option>
          {PIPELINE_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={source} onChange={(e) => setSource(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">Source</option>
          {LEAD_SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={followUpDue} onChange={(e) => setFollowUpDue(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="">Follow-up</option>
          <option value="true">Due now</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="createdAt">Sort: Created</option>
          <option value="aiScore">Sort: Score</option>
          <option value="nextFollowUpAt">Sort: Follow-up</option>
          <option value="name">Sort: Name</option>
          <option value="location">Sort: Location</option>
        </select>
        <select value={dir} onChange={(e) => setDir(e.target.value)} className="h-9 rounded-md border border-white/10 bg-[#0f1525] px-2 text-xs">
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>
        <label className="flex items-center gap-1 text-xs text-muted-foreground">
          <input type="checkbox" checked={excludeDnc} onChange={(e) => setExcludeDnc(e.target.checked)} />
          Hide DNC
        </label>
      </div>

      {loading ? (
        <LoadingState rows={10} />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="Manual Lead Mode: import CSV, paste from Google Sheets, or add leads manually."
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="outline" asChild><Link href="/import">Import leads</Link></Button>
            </div>
          }
        />
      ) : (
        <LeadTable leads={leads} selectedId={selectedId} onSelect={selectLead} />
      )}

      <LeadDetailPanel leadId={selectedId} onClose={closePanel} onUpdated={refreshLeads} />
    </div>
  );
}
