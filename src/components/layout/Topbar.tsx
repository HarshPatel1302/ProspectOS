"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Download, LayoutDashboard, Settings, Upload, Users, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const mobileNav = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!search.trim()) return;
    router.push(`/leads?search=${encodeURIComponent(search.trim())}`);
  }

  async function handleCsvImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/leads/import-csv", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      const parts = [`Imported ${data.imported} leads`];
      if (data.duplicates > 0) parts.push(`${data.duplicates} duplicates skipped`);
      if (data.errors?.length > 0) parts.push(`${data.errors.length} rows failed`);
      toast.success(parts.join(" · "));

      if (data.errors?.length > 0) {
        toast.message("Import warnings", {
          description: data.errors.slice(0, 3).join("; "),
          duration: 10000,
        });
      }

      router.push("/leads");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "CSV import failed");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#141b2d]">
      <div className="flex h-14 items-center gap-3 px-4">
        <form onSubmit={handleSearchSubmit} className="flex-1">
          <Input
            placeholder="Global search leads..."
            className="max-w-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        <label className="cursor-pointer">
          <input
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCsvImport}
          />
          <Button size="sm" variant="outline" type="button" asChild>
            <span>
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Import CSV</span>
            </span>
          </Button>
        </label>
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
