"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScoreBadge } from "@/components/leads/ScoreBadge";

export type FollowUpTask = {
  id: string;
  title: string;
  description: string;
  dueAt: string | Date;
  status: string;
  channel: string;
  lead?: {
    id: string;
    name: string;
    company?: string | null;
    location?: string | null;
    email?: string | null;
    phone?: string | null;
    aiScore?: number | null;
    currentStatus?: string | null;
  } | null;
};

function dueLabel(dueAt: string | Date): { label: string; className: string } {
  const due = new Date(dueAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round((startOfDue.getTime() - startOfToday.getTime()) / 86400000);

  if (diffDays < 0) return { label: "Overdue", className: "bg-red-500/20 text-red-300" };
  if (diffDays === 0) return { label: "Due today", className: "bg-amber-500/20 text-amber-300" };
  if (diffDays === 1) return { label: "Tomorrow", className: "bg-blue-500/20 text-blue-300" };
  return { label: formatDate(dueAt), className: "bg-slate-500/20 text-slate-300" };
}

export function FollowUpTimeline({
  tasks,
  onMarkDone,
  onSkip,
  onReschedule,
  onAddCallNotes,
  showLeadInfo = true,
}: {
  tasks: FollowUpTask[];
  onMarkDone: (id: string) => void;
  onSkip?: (id: string) => void;
  onReschedule?: (id: string, dueAt: string) => void;
  onAddCallNotes?: (notes: string) => void;
  showLeadInfo?: boolean;
}) {
  const [callNotes, setCallNotes] = useState("");

  if (tasks.length === 0) {
    return <p className="text-xs text-muted-foreground">No follow-up tasks yet.</p>;
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => {
        const lead = task.lead;
        const due = dueLabel(task.dueAt);

        return (
          <div
            key={task.id}
            className="rounded-lg border border-white/10 bg-[#0f1525] p-4 transition-colors hover:border-white/20"
          >
            {showLeadInfo && lead ? (
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-white/5 pb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/leads?selected=${lead.id}`}
                      className="truncate text-base font-semibold text-white hover:text-blue-300"
                    >
                      {lead.name}
                    </Link>
                    <ScoreBadge score={lead.aiScore} />
                    <Badge className={due.className}>{due.label}</Badge>
                  </div>
                  {(lead.company || lead.currentStatus) && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        {[lead.currentStatus, lead.company].filter(Boolean).join(" · ")}
                      </span>
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                    {lead.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {lead.location}
                      </span>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex items-center gap-1 hover:text-blue-300"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Mail className="h-3 w-3" />
                        {lead.email}
                      </a>
                    )}
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1 hover:text-green-300"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Phone className="h-3 w-3" />
                        {lead.phone}
                      </a>
                    )}
                  </div>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/leads?selected=${lead.id}`}>View lead</Link>
                </Button>
              </div>
            ) : (
              <div className="mb-2">
                <Badge className={due.className}>{due.label}</Badge>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{task.title}</p>
                  <Badge variant="outline" className="text-[10px] capitalize">
                    {task.channel}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{task.description}</p>
                {!showLeadInfo && (
                  <p className="mt-2 text-[10px] text-muted-foreground">Due: {formatDate(task.dueAt)}</p>
                )}
              </div>
              {task.status === "pending" && (
                <div className="flex shrink-0 flex-col gap-1">
                  <Button size="sm" variant="outline" onClick={() => onMarkDone(task.id)}>
                    Done
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => onSkip?.(task.id)}>
                    Skip
                  </Button>
                </div>
              )}
              {task.status === "done" && (
                <Badge className="bg-emerald-500/20 text-emerald-300">Done</Badge>
              )}
              {task.status === "skipped" && (
                <Badge className="bg-slate-500/20 text-slate-300">Skipped</Badge>
              )}
            </div>

            {task.status === "pending" && onReschedule && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground">Reschedule:</span>
                <Input
                  type="date"
                  className="h-8 max-w-[160px] text-xs"
                  onChange={(e) => e.target.value && onReschedule(task.id, e.target.value)}
                />
              </div>
            )}
          </div>
        );
      })}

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
