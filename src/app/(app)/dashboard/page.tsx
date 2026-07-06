"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ScoreBadge } from "@/components/leads/ScoreBadge";
import { LeadActionButtons } from "@/components/leads/LeadActionButtons";
import { SourceBadge } from "@/components/leads/SourceBadge";
import { LoadingState } from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { shouldCallLead } from "@/lib/lead-tier";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function WorkList({
  title,
  leads,
  empty,
}: {
  title: string;
  leads: any[];
  empty: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {leads.length === 0 ? (
          <p className="text-xs text-muted-foreground">{empty}</p>
        ) : (
          leads.map((lead) => (
            <Link
              key={lead.id}
              href={`/leads?selected=${lead.id}`}
              className="block rounded-md border border-white/5 px-3 py-2 hover:bg-white/5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium">{lead.name}</div>
                  <div className="text-xs text-muted-foreground">{lead.location || lead.phone}</div>
                  <SourceBadge source={lead.source} />
                  {shouldCallLead(lead.aiScore, !!lead.phone) && (
                    <span className="mt-1 block text-[10px] font-medium text-red-300">
                      Should call: Yes
                    </span>
                  )}
                </div>
                <ScoreBadge score={lead.aiScore} showTier />
              </div>
              <LeadActionButtons leadId={lead.id} name={lead.name} phone={lead.phone} compact />
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState rows={8} />;
  if (!data) return <div className="text-sm text-muted-foreground">Failed to load dashboard.</div>;

  const work = data.todaysWork || {};

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-xs text-muted-foreground">Today&apos;s work — NDM SK Technology</p>
      </div>

      <StatsCards stats={data.stats} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <WorkList
          title="Call now (Hot 8+)"
          leads={work.callNow || []}
          empty="No hot leads waiting — check Follow-ups"
        />
        <WorkList
          title="WhatsApp today (Warm)"
          leads={work.whatsAppToday || []}
          empty="No warm follow-ups due"
        />
        <WorkList
          title="New in last 24h"
          leads={work.newToday || []}
          empty="No new leads — share your Tally form"
        />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Overdue follow-ups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(work.overdue || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">All caught up</p>
            ) : (
              work.overdue.map((task: any) => (
                <Link
                  key={task.id}
                  href={`/leads?selected=${task.lead.id}`}
                  className="block rounded-md border border-red-500/20 px-3 py-2 text-xs hover:bg-white/5"
                >
                  <div className="font-medium">{task.lead.name}</div>
                  <div className="text-muted-foreground">{task.title}</div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Course interest</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.courseBreakdown}>
                <XAxis dataKey="course" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <Tooltip contentStyle={{ background: "#141b2d", border: "1px solid rgba(255,255,255,0.1)" }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top hot leads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.highScoreLeads.map((lead: any) => (
              <Link
                key={lead.id}
                href={`/leads?selected=${lead.id}`}
                className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2 hover:bg-white/5"
              >
                <div>
                  <div className="text-sm font-medium">{lead.name}</div>
                  <div className="text-xs text-muted-foreground">{lead.location}</div>
                </div>
                <ScoreBadge score={lead.aiScore} showTier />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
