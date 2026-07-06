"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { LeadTable } from "@/components/leads/LeadTable";
import { LeadDetailPanel } from "@/components/leads/LeadDetailPanel";
import { AddLeadDialog } from "@/components/leads/AddLeadDialog";
import { LoadingState } from "@/components/shared/LoadingState";
import { Input } from "@/components/ui/input";

export default function LeadsPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedId = searchParams.get("selected");
  const [scoreTier, setScoreTier] = useState(searchParams.get("scoreTier") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");

  useEffect(() => {
    const params = new URLSearchParams();
    if (scoreTier) params.set("scoreTier", scoreTier);
    if (search) params.set("search", search);
    const leadListId = searchParams.get("leadListId");
    if (leadListId) params.set("leadListId", leadListId);

    setLoading(true);
    fetch(`/api/leads?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .finally(() => setLoading(false));
  }, [scoreTier, search, searchParams]);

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
    const params = new URLSearchParams();
    if (scoreTier) params.set("scoreTier", scoreTier);
    if (search) params.set("search", search);
    const leadListId = searchParams.get("leadListId");
    if (leadListId) params.set("leadListId", leadListId);
    setLoading(true);
    fetch(`/api/leads?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .finally(() => setLoading(false));
  }

  return (
    <div className="space-y-4">
      <AddLeadDialog onCreated={refreshLeads} />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Leads</h1>
          <p className="text-xs text-muted-foreground">{leads.length} leads loaded</p>
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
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
        </div>
      </div>

      {loading ? (
        <LoadingState rows={10} />
      ) : (
        <LeadTable leads={leads} selectedId={selectedId} onSelect={selectLead} />
      )}

      <LeadDetailPanel leadId={selectedId} onClose={closePanel} />
    </div>
  );
}
