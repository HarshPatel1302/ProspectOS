"use client";

import { useEffect, useState } from "react";
import { FollowUpTimeline } from "@/components/leads/FollowUpTimeline";
import { LoadingState } from "@/components/shared/LoadingState";
import { toast } from "sonner";

export default function FollowUpsPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/followups")
      .then((r) => r.json())
      .then((d) => setTasks(d.tasks || []))
      .finally(() => setLoading(false));
  }, []);

  async function markDone(id: string) {
    await fetch(`/api/followups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "done" } : t)));
    toast.success("Follow-up marked done");
  }

  if (loading) return <LoadingState rows={6} />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Follow-ups</h1>
        <p className="text-xs text-muted-foreground">Daily tasks for calls and message follow-ups</p>
      </div>
      <FollowUpTimeline tasks={tasks} onMarkDone={markDone} />
    </div>
  );
}
