"use client";

import type { SearchPlan } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function SearchPlanPreview({
  plan,
  approved,
  onApprove,
}: {
  plan: SearchPlan | null;
  approved: boolean;
  onApprove: () => void;
}) {
  if (!plan) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Search Plan Preview</CardTitle>
        {approved ? (
          <Badge className="bg-emerald-500/20 text-emerald-300">Approved</Badge>
        ) : (
          <button
            onClick={onApprove}
            className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-500"
          >
            Approve Plan
          </button>
        )}
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 text-xs">
        <Section title="Target Personas" items={plan.target_personas} />
        <Section title="Locations" items={plan.locations} />
        <Section title="Keywords" items={plan.keywords} />
        <Section title="Negative Keywords" items={plan.negative_keywords} />
        <Section title="Sources" items={plan.sources} />
        <Section title="Course Focus" items={plan.course_focus} />
        <Section title="Required Fields" items={plan.required_fields} />
        <Section title="Intent Signals" items={plan.intent_signals_to_detect} />
        <div>
          <div className="mb-2 font-semibold text-muted-foreground">Lead Count</div>
          <div>{plan.lead_count}</div>
        </div>
        <div>
          <div className="mb-2 font-semibold text-muted-foreground">Search Queries</div>
          <ul className="space-y-1">
            {plan.search_queries.map((q) => (
              <li key={q} className="rounded bg-white/5 px-2 py-1">{q}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-2 font-semibold text-muted-foreground">{title}</div>
      <div className="flex flex-wrap gap-1">
        {items.map((item) => (
          <Badge key={item} variant="outline" className="text-[10px]">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}
