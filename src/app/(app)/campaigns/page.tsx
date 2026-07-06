import { Lock } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TALLY_FORM_URL } from "@/lib/constants/quick-replies";

export default function CampaignsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Campaigns</h1>
        <p className="text-xs text-muted-foreground">Multi-step outreach sequences — coming in Phase 2</p>
      </div>

      <Card className="border-amber-500/20">
        <CardContent className="flex items-start gap-3 p-6">
          <Lock className="mt-0.5 h-5 w-5 text-amber-300" />
          <div className="space-y-2 text-xs">
            <p className="font-medium text-amber-200">Campaign builder is not available yet</p>
            <p className="text-muted-foreground">
              For now, use Leads + Follow-ups for daily outreach. Share your Tally form on WhatsApp status
              and Instagram bio for instant lead capture.
            </p>
            <Button size="sm" variant="outline" asChild>
              <Link href="/leads">Go to Leads</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <EmptyState
        title="Day 0 / 2 / 5 / 10 / 15 sequences"
        description="Automated email and WhatsApp campaign sequences with manual approval will ship in a future update. Your current workflow: Tally → CRM alert → copy AI draft → WhatsApp."
        action={
          <Button size="sm" variant="outline" className="mt-4" asChild>
            <Link href={TALLY_FORM_URL} target="_blank">Open Tally form</Link>
          </Button>
        }
      />
    </div>
  );
}
