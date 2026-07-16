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
import { LEAD_SOURCES } from "@/lib/constants";
import { INDIAN_STATES, getCitiesForState } from "@/lib/constants/form-options";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Pagination = { page: number; limit: number; total: number; pages: number };

export default function LeadsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [leads, setLeads] = useState<any[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 100, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const selectedId = searchParams.get("selected");
  const page = Number(searchParams.get("page") || 1);
  const limit = Number(searchParams.get("limit") || 100);
  const [scoreTier, setScoreTier] = useState(searchParams.get("scoreTier") || "");
  const [pipelineStage, setPipelineStage] = useState(searchParams.get("pipelineStage") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [hasPhone, setHasPhone] = useState(searchParams.get("hasPhone") || "");
  const [hasEmail, setHasEmail] = useState(searchParams.get("hasEmail") || "");
  const [state, setState] = useState(searchParams.get("state") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [source, setSource] = useState(searchParams.get("source") || "");
  const [followUpDue, setFollowUpDue] = useState(searchParams.get("followUpDue") || "");
  const [excludeDnc, setExcludeDnc] = useState(searchParams.get("excludeDnc") !== "false");
  const [sort, setSort] = useState(searchParams.get("sort") || "createdAt");
  const [dir, setDir] = useState(searchParams.get("dir") || "desc");

  const leadListId = searchParams.get("leadListId");
  const cityOptions = state ? getCitiesForState(state) : [];

  const queryString = [
    `page=${page}`,
    `limit=${limit}`,
    scoreTier && `scoreTier=${encodeURIComponent(scoreTier)}`,
    pipelineStage && `pipelineStage=${encodeURIComponent(pipelineStage)}`,
    search && `search=${encodeURIComponent(search)}`,
    hasPhone && `hasPhone=${hasPhone}`,
    hasEmail && `hasEmail=${hasEmail}`,
    state && `state=${encodeURIComponent(state)}`,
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
      .then((d) => {
        setLeads(d.leads || []);
        setPagination(d.pagination || { page: 1, limit: 100, total: 0, pages: 0 });
      })
      .finally(() => setLoading(false));
  }, [queryString]);

  function updateParams(updates: Record<string, string | number | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, String(value));
    }
    router.push(`/leads?${params.toString()}`);
  }

  function selectLead(id: string) {
    updateParams({ selected: id });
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
      .then((d) => {
        setLeads(d.leads || []);
        setPagination(d.pagination || pagination);
      })
      .finally(() => setLoading(false));
  }

  const rangeStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="space-y-4">
      <AddLeadDialog onCreated={refreshLeads} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Leads</h1>
          <p className="text-xs text-muted-foreground">
            Showing {rangeStart}–{rangeEnd} of {pagination.total} leads
          </p>
        </div>
        <Button size="sm" variant="outline" asChild>
          <Link href="/import">Import leads</Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-lg border border-white/10 bg-[#0f1525] p-3">
        <Input
          placeholder="Filter by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onBlur={() => updateParams({ search: search || null, page: 1 })}
          onKeyDown={(e) => e.key === "Enter" && updateParams({ search: search || null, page: 1 })}
          className="w-full sm:w-44"
        />
        <select value={scoreTier} onChange={(e) => updateParams({ scoreTier: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">All scores</option>
          <option value="hot">Hot 8-10</option>
          <option value="warm">Warm 5-7</option>
          <option value="cold">Cold 1-4</option>
        </select>
        <select value={hasPhone} onChange={(e) => updateParams({ hasPhone: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">Phone</option>
          <option value="true">Has phone</option>
        </select>
        <select value={hasEmail} onChange={(e) => updateParams({ hasEmail: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">Email</option>
          <option value="true">Has email</option>
        </select>
        <select value={state} onChange={(e) => updateParams({ state: e.target.value || null, city: null, page: 1 })} className="crm-select">
          <option value="">All states</option>
          {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={city} onChange={(e) => updateParams({ city: e.target.value || null, page: 1 })} className="crm-select" disabled={!state}>
          <option value="">All cities</option>
          {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={pipelineStage} onChange={(e) => updateParams({ pipelineStage: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">Pipeline</option>
          {PIPELINE_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={source} onChange={(e) => updateParams({ source: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">Source</option>
          {LEAD_SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={followUpDue} onChange={(e) => updateParams({ followUpDue: e.target.value || null, page: 1 })} className="crm-select">
          <option value="">Follow-up</option>
          <option value="true">Due now</option>
        </select>
        <select value={sort} onChange={(e) => updateParams({ sort: e.target.value, page: 1 })} className="crm-select">
          <option value="createdAt">Sort: Created</option>
          <option value="aiScore">Sort: Score</option>
          <option value="nextFollowUpAt">Sort: Follow-up</option>
          <option value="name">Sort: Name</option>
          <option value="location">Sort: Location</option>
        </select>
        <select value={dir} onChange={(e) => updateParams({ dir: e.target.value, page: 1 })} className="crm-select">
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>
        <select value={limit} onChange={(e) => updateParams({ limit: Number(e.target.value), page: 1 })} className="crm-select">
          <option value="50">50 / page</option>
          <option value="100">100 / page</option>
          <option value="200">200 / page</option>
        </select>
        <label className="flex items-center gap-1 text-xs text-muted-foreground">
          <input type="checkbox" checked={excludeDnc} onChange={(e) => updateParams({ excludeDnc: e.target.checked ? "true" : "false", page: 1 })} />
          Hide DNC
        </label>
      </div>

      {loading ? (
        <LoadingState rows={10} />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="Import CSV, paste from Google Sheets, or add leads manually."
          action={
            <Button size="sm" variant="outline" asChild><Link href="/import">Import leads</Link></Button>
          }
        />
      ) : (
        <>
          <LeadTable leads={leads} selectedId={selectedId} onSelect={selectLead} />
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0f1525] px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page <= 1}
                  onClick={() => updateParams({ page: pagination.page - 1 })}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => updateParams({ page: pagination.page + 1 })}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <LeadDetailPanel leadId={selectedId} onClose={closePanel} onUpdated={refreshLeads} />
    </div>
  );
}
