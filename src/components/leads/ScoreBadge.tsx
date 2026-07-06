"use client";

import { getScoreBadgeClass } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ScoreBadge({ score, className }: { score?: number | null; className?: string }) {
  if (score == null) {
    return <Badge variant="outline" className={cn("text-muted-foreground", className)}>—</Badge>;
  }

  return (
    <Badge
      variant="outline"
      className={cn("font-bold tabular-nums", getScoreBadgeClass(score), className)}
    >
      {score}/10
    </Badge>
  );
}
