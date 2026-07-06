"use client";

import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
}: {
  tasks: Task[];
  onMarkDone: (id: string) => void;
}) {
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
              <Button size="sm" variant="outline" onClick={() => onMarkDone(task.id)}>
                Done
              </Button>
            )}
            {task.status === "done" && (
              <Badge className="bg-emerald-500/20 text-emerald-300">Done</Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
