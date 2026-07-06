"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ScoreBadge } from "@/components/leads/ScoreBadge";
import { LoadingState } from "@/components/shared/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-xs text-muted-foreground">NDM SK Technology lead pipeline overview</p>
      </div>

      <StatsCards stats={data.stats} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Course Interest Breakdown</CardTitle>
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
            <CardTitle>High-Score Leads</CardTitle>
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
                <ScoreBadge score={lead.aiScore} />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Lead Lists</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.recentLists.map((list: any) => (
              <div key={list.id} className="flex justify-between rounded-md border border-white/5 px-3 py-2 text-xs">
                <span>{list.name}</span>
                <span className="text-muted-foreground">{list._count.leads} leads</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Follow-up Reminders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.followUpReminders.map((task: any) => (
              <div key={task.id} className="rounded-md border border-white/5 px-3 py-2 text-xs">
                <div className="font-medium">{task.lead.name}</div>
                <div className="text-muted-foreground">{task.title}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
