"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  LayoutDashboard,
  Settings,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CreditsUsageBar } from "@/components/layout/CreditsUsageBar";

const nav = [
  { href: "/dashboard", label: "Dashboard", subtitle: "Today's work", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", subtitle: "All students", icon: Users },
  { href: "/import", label: "Import", subtitle: "CSV & paste", icon: Upload },
  { href: "/follow-ups", label: "Follow-ups", subtitle: "Due today", icon: CalendarClock },
  { href: "/settings", label: "Settings", subtitle: "Workspace", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-white/10 bg-[#111827] md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight">ProspectOS</div>
          <div className="text-[10px] text-muted-foreground">NDM SK Technology</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 transition-colors",
                active
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-sm">{item.label}</div>
                <div className="text-[10px] opacity-70">{item.subtitle}</div>
              </div>
            </Link>
          );
        })}
      </nav>

      <CreditsUsageBar />
    </aside>
  );
}
