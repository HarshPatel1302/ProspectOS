"use client";

import { useEffect, useState } from "react";

export function CreditsUsageBar() {
  const [creditsUsed, setCreditsUsed] = useState(0);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((d) => setCreditsUsed(d.stats?.totalLeads || 0))
      .catch(() => undefined);
  }, []);

  const maxCredits = 1000;
  const pct = Math.min(100, (creditsUsed / maxCredits) * 100);

  return (
    <div className="border-t border-white/10 p-3">
      <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>API Usage</span>
        <span>{creditsUsed} leads processed</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
