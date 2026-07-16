import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statLabels: Record<string, string> = {
  hotLeads: "Hot Leads",
  warmLeads: "Warm Leads",
  coldLeads: "Cold Leads",
  interestedLeads: "Interested",
  convertedLeads: "Converted",
  dncLeads: "DNC",
  phonesFound: "Phone Numbers",
  followUpsDueToday: "Follow-ups Due",
};

const statOrder = [
  "hotLeads",
  "warmLeads",
  "coldLeads",
  "interestedLeads",
  "convertedLeads",
  "dncLeads",
  "phonesFound",
  "followUpsDueToday",
] as const;

export function StatsCards({ stats }: { stats: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      {statOrder.map((key) => (
        <Card key={key} className="border-white/10 bg-[#0f1525]">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">
              {statLabels[key]}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{stats[key] ?? 0}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
