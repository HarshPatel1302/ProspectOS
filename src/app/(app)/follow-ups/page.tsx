"use client";

import { useEffect, useMemo, useState } from "react";
import { FollowUpTimeline, type FollowUpTask } from "@/components/leads/FollowUpTimeline";
import { LoadingState } from "@/components/shared/LoadingState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Search } from "lucide-react";

type StatusFilter = "pending" | "done" | "skipped" | "all";

function matchesSearch(task: FollowUpTask, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  const lead = task.lead;
  return [
    lead?.name,
    lead?.company,
    lead?.email,
    lead?.phone,
    lead?.location,
    lead?.currentStatus,
    task.title,
    task.description,
  ]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(q));
}

function groupLabel(task: FollowUpTask): "overdue" | "today" | "upcoming" | "done" {
  if (task.status !== "pending") return "done";
  const due = new Date(task.dueAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round((startOfDue.getTime() - startOfToday.getTime()) / 86400000);
  if (diffDays < 0) return "overdue";
  if (diffDays === 0) return "today";
  return "upcoming";
}

export default function FollowUpsPage() {
  const [tasks, setTasks] = useState<FollowUpTask[]>([]);
  const [apiStats, setApiStats] = useState<{
    totalLeads: number;
    leadsDueToday: number;
    leadsOverdue: number;
    openTasks: number;
    tasksDueToday: number;
    tasksOverdue: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");

  useEffect(() => {
    fetch("/api/followups")
      .then((r) => r.json())
      .then((d) => {
        setTasks(d.tasks || []);
        setApiStats(d.stats || null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function patchTask(id: string, body: Record<string, string>) {
    const res = await fetch(`/api/followups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Update failed");
    return res.json();
  }

  async function markDone(id: string) {
    await patchTask(id, { status: "done" });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "done" } : t)));
    toast.success("Follow-up marked done");
  }

  async function skipTask(id: string) {
    await patchTask(id, { status: "skipped" });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "skipped" } : t)));
    toast.message("Follow-up skipped");
  }

  async function rescheduleTask(id: string, dueAt: string) {
    await patchTask(id, { dueAt });
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, dueAt: new Date(dueAt).toISOString() } : t))
    );
    toast.success("Follow-up rescheduled");
  }

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      return matchesSearch(task, search);
    });
  }, [tasks, search, statusFilter]);

  const grouped = useMemo(() => {
    const groups: Record<string, FollowUpTask[]> = {
      overdue: [],
      today: [],
      upcoming: [],
      done: [],
    };
    for (const task of filtered) {
      groups[groupLabel(task)].push(task);
    }
    return groups;
  }, [filtered]);

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === "pending");
    return {
      pending: pending.length,
      overdue: pending.filter((t) => groupLabel(t) === "overdue").length,
      today: pending.filter((t) => groupLabel(t) === "today").length,
    };
  }, [tasks]);

  if (loading) return <LoadingState rows={6} />;

  const sections = [
    { key: "overdue", title: "Overdue", tasks: grouped.overdue, accent: "text-red-300" },
    { key: "today", title: "Due today", tasks: grouped.today, accent: "text-amber-300" },
    { key: "upcoming", title: "Upcoming", tasks: grouped.upcoming, accent: "text-blue-300" },
    { key: "done", title: "Completed / skipped", tasks: grouped.done, accent: "text-slate-400" },
  ].filter((section) => section.tasks.length > 0);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Follow-ups</h1>
        {apiStats ? (
          <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">{apiStats.totalLeads}</span> leads in CRM ·{" "}
              <span className="font-medium text-amber-300">{apiStats.leadsDueToday}</span> leads due today ·{" "}
              <span className="font-medium text-red-300">{apiStats.leadsOverdue}</span> leads overdue
            </p>
            <p>
              <span className="font-medium text-foreground">{apiStats.openTasks}</span> open tasks
              <span className="opacity-70"> (5-step sequence per lead)</span> ·{" "}
              {apiStats.tasksDueToday} tasks due today · {apiStats.tasksOverdue} tasks overdue
            </p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {stats.pending} open tasks · {stats.overdue} overdue · {stats.today} due today
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#0f1525] p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, company, email, location..."
            className="h-9 pl-8 text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(["pending", "done", "skipped", "all"] as StatusFilter[]).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              className="h-8 text-[11px] capitalize"
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-white/10 p-8 text-center text-sm text-muted-foreground">
          No follow-ups match your search.
        </p>
      ) : (
        sections.map((section) =>
          section.tasks.length > 0 ? (
            <div key={section.key} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className={`text-sm font-medium ${section.accent}`}>{section.title}</h2>
                <span className="text-xs text-muted-foreground">({section.tasks.length})</span>
              </div>
              <FollowUpTimeline
                tasks={section.tasks}
                onMarkDone={markDone}
                onSkip={skipTask}
                onReschedule={rescheduleTask}
                showLeadInfo
              />
            </div>
          ) : null
        )
      )}
    </div>
  );
}
