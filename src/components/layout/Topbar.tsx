"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Upload, LayoutDashboard, Settings, Users, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants";
import { cn } from "@/lib/utils";

const mobileNav = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Topbar() {
  const pathname = usePathname();
  const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/leads": "Leads",
    "/import": "Import",
    "/follow-ups": "Follow-ups",
    "/settings": "Settings",
    "/campaigns": "Campaigns",
  };
  const title =
    Object.entries(pageTitles).find(([path]) => pathname === path || pathname.startsWith(`${path}/`))?.[1] ||
    "ProspectOS";

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#141b2d]/95 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          <p className="text-[10px] text-muted-foreground">{COMPANY_INFO.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href="/import?method=csv">
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Import CSV</span>
            </Link>
          </Button>
          <Button
            size="sm"
            variant="outline"
            type="button"
            onClick={() => {
              window.location.href = "/api/leads/export";
            }}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-white/5 px-2 py-1 md:hidden">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[10px]",
                active ? "bg-blue-600/20 text-blue-300" : "text-muted-foreground"
              )}
            >
              <Icon className="h-3 w-3" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
