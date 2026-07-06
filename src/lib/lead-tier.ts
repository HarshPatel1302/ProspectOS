export type LeadTier = "hot" | "warm" | "cold" | "unscored";

export function getLeadTier(score: number | null | undefined): LeadTier {
  if (score == null) return "unscored";
  if (score >= 8) return "hot";
  if (score >= 5) return "warm";
  return "cold";
}

export function getLeadTierLabel(tier: LeadTier): string {
  switch (tier) {
    case "hot":
      return "Hot";
    case "warm":
      return "Warm";
    case "cold":
      return "Cold";
    default:
      return "Unscored";
  }
}

export function shouldCallLead(score: number | null | undefined, hasPhone: boolean): boolean {
  return hasPhone && (score ?? 0) >= 8;
}

export const TIER_STYLES: Record<LeadTier, string> = {
  hot: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  warm: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  cold: "border-red-500/40 bg-red-500/15 text-red-300",
  unscored: "border-white/10 bg-white/5 text-muted-foreground",
};
