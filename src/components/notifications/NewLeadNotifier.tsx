"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

export function NewLeadNotifier() {
  const lastCount = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => undefined);
    }

    async function poll() {
      try {
        const res = await fetch("/api/dashboard/stats");
        const data = await res.json();
        const total = data.stats?.totalLeads ?? 0;
        if (lastCount.current !== null && total > lastCount.current) {
          const newLeads = data.todaysWork?.newToday || [];
          const latest = newLeads[0];
          const name = latest?.name || "New lead";
          toast.success(`New lead: ${name}`, {
            description: "Open Leads to view and reply",
            duration: 8000,
          });
          if (Notification.permission === "granted") {
            new Notification("ProspectOS — New lead", {
              body: `${name} just arrived`,
              icon: "/favicon.ico",
            });
          }
        }
        lastCount.current = total;
      } catch {
        // ignore poll errors
      }
    }

    poll();
    const id = setInterval(poll, 30000);
    return () => clearInterval(id);
  }, []);

  return null;
}
