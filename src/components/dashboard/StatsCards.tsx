import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statLabels: Record<string, string> = {
  totalLeads: "Total Leads",
  hotLeads: "Hot Leads",
  warmLeads: "Warm Leads",
  coldLeads: "Cold Leads",
  interestedLeads: "Interested",
  convertedLeads: "Converted",
  dncLeads: "DNC",
  emailsFound: "Emails Found",
  phonesFound: "Phone Numbers",
  followUpsDueToday: "Follow-ups Due",
};

export function StatsCards({ stats }: { stats: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {Object.entries(statLabels).map(([key, label]) => (
        <Card key={key} className="border-white/10 bg-[#0f1525]">
          <CardHeader className="pb-1">
            <CardTitle className="text-[11px] font-medium text-muted-foreground">{label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{stats[key] ?? 0}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
