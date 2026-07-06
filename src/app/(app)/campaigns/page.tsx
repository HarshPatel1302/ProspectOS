"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingState } from "@/components/shared/LoadingState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((d) => setCampaigns(d.campaigns || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState rows={4} />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Campaigns</h1>
        <p className="text-xs text-muted-foreground">Multi-step outreach sequences with manual approval</p>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          description="Full campaign builder with Day 0/2/5/10/15 sequences is coming in Phase 2. Create a lead list first, then launch a campaign."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {campaigns.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">{c.name}</CardTitle>
                  <Badge variant="outline">{c.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Course: {c.course?.name} · Daily limit: {c.dailyLimit}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
