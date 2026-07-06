"use client";

import { useState } from "react";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type Task = {
  id: string;
  title: string;
  description: string;
  dueAt: string | Date;
  status: string;
  channel: string;
};

export function FollowUpTimeline({
  tasks,
  onMarkDone,
  onSkip,
  onReschedule,
  onAddCallNotes,
}: {
  tasks: Task[];
  onMarkDone: (id: string) => void;
  onSkip?: (id: string) => void;
  onReschedule?: (id: string, dueAt: string) => void;
  onAddCallNotes?: (notes: string) => void;
}) {
  const [callNotes, setCallNotes] = useState("");

  if (tasks.length === 0) {
    return <p className="text-xs text-muted-foreground">No follow-up tasks yet.</p>;
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div key={task.id} className="rounded-lg border border-white/10 bg-[#0f1525] p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{task.title}</p>
                <Badge variant="outline" className="text-[10px]">{task.channel}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{task.description}</p>
              <p className="mt-2 text-[10px] text-muted-foreground">Due: {formatDate(task.dueAt)}</p>
            </div>
            {task.status === "pending" && (
              <div className="flex flex-col gap-1">
                <Button size="sm" variant="outline" onClick={() => onMarkDone(task.id)}>Done</Button>
                <Button size="sm" variant="ghost" onClick={() => onSkip?.(task.id)}>Skip</Button>
              </div>
            )}
            {task.status === "done" && (
              <Badge className="bg-emerald-500/20 text-emerald-300">Done</Badge>
            )}
            {task.status === "skipped" && (
              <Badge className="bg-slate-500/20 text-slate-300">Skipped</Badge>
            )}
          </div>
          {task.status === "pending" && (
            <div className="mt-2 flex gap-2">
              <Input
                type="date"
                className="h-8 text-xs"
                onChange={(e) => e.target.value && onReschedule?.(task.id, e.target.value)}
              />
            </div>
          )}
        </div>
      ))}
      {onAddCallNotes && (
      <div className="rounded border border-white/10 p-3">
        <p className="mb-2 text-xs font-medium">Add call notes</p>
        <Input
          placeholder="Notes from today's call..."
          value={callNotes}
          onChange={(e) => setCallNotes(e.target.value)}
          className="mb-2"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!callNotes.trim()}
          onClick={() => {
            onAddCallNotes(callNotes);
            setCallNotes("");
          }}
        >
          Save notes
        </Button>
      </div>
      )}
    </div>
  );
}
