"use client";

import { getScoreBadgeClass, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { getLeadTier, getLeadTierLabel, TIER_STYLES } from "@/lib/lead-tier";

export function ScoreBadge({ score, className, showTier }: { score?: number | null; className?: string; showTier?: boolean }) {
  if (score == null) {
    return <Badge variant="outline" className={cn("text-muted-foreground", className)}>—</Badge>;
  }

  const tier = getLeadTier(score);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Badge
        variant="outline"
        className={cn("font-bold tabular-nums", getScoreBadgeClass(score))}
      >
        {score}/10
      </Badge>
      {showTier && (
        <Badge variant="outline" className={cn("text-[10px]", TIER_STYLES[tier])}>
          {getLeadTierLabel(tier)}
        </Badge>
      )}
    </div>
  );
}
