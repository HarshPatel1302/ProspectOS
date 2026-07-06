"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Download, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Topbar() {
  const router = useRouter();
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
      toast.success(`Imported ${data.imported} leads`);
      router.push("/leads");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "CSV import failed");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-white/10 bg-[#141b2d] px-4">
      <form onSubmit={handleSearchSubmit} className="flex-1">
        <Input
          placeholder="Global search leads..."
          className="max-w-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>
      <Link href="/search">
        <Button size="sm" type="button">
          <Search className="h-4 w-4" />
          Run Search
        </Button>
      </Link>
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
            Import CSV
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
        Export CSV
      </Button>
    </header>
  );
}
