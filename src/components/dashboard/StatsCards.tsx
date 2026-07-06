import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statLabels: Record<string, string> = {
  totalLeads: "Total Leads",
  emailsFound: "Emails Found",
  phonesFound: "Phone Numbers",
  averageAiScore: "Avg AI Score",
  highIntentCount: "High Intent",
  followUpsDueToday: "Follow-ups Due",
  callsDueToday: "Calls Due Today",
};

export function StatsCards({ stats }: { stats: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 2xl:grid-cols-7">
      {Object.entries(statLabels).map(([key, label]) => (
        <Card key={key}>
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
