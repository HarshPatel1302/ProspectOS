"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Papa from "papaparse";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/EmptyState";
import { Download, Upload } from "lucide-react";

type PreviewRow = {
  rowIndex: number;
  data: Record<string, string>;
  status: "valid" | "warning" | "error";
  errors: string[];
  warnings: string[];
};

export default function ImportPageClient() {
  const searchParams = useSearchParams();
  const [method, setMethod] = useState<"csv" | "paste">("csv");
  const [pasteText, setPasteText] = useState("");
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [detectedFormat, setDetectedFormat] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [manualMode, setManualMode] = useState(true);

  useEffect(() => {
    fetch("/api/settings/integrations")
      .then((r) => r.json())
      .then((d) => setManualMode(d.manualLeadMode ?? true));
    if (searchParams.get("method") === "csv") setMethod("csv");
  }, [searchParams]);

  async function runPreview(rows: Record<string, string>[]) {
    setLoading(true);
    try {
      const res = await fetch("/api/leads/import/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPreview(data.preview);
      setSummary(data.summary);
      setDetectedFormat(data.format || null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Preview failed");
    } finally {
      setLoading(false);
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => runPreview(result.data),
    });
    e.target.value = "";
  }

  function handlePastePreview() {
    if (!pasteText.trim()) return;
    Papa.parse<Record<string, string>>(pasteText, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => runPreview(result.data),
    });
  }

  async function handleCommit() {
    const validRows = preview
      .filter((r) => r.status !== "error")
      .map((r) => r.data);
    if (validRows.length === 0) {
      toast.error("No valid rows to import");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/leads/import/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: validRows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Imported ${data.created} leads · ${data.duplicates} duplicates skipped`);
      if (data.errors?.length) {
        toast.message("Some rows failed", { description: data.errors.slice(0, 3).join("; ") });
      }
      window.location.href = "/leads";
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Import Leads</h1>
        <p className="text-xs text-muted-foreground">
          Upload CSV, paste from Google Sheets, validate, then save to CRM
        </p>
      </div>

      {manualMode && (
        <Card className="border-blue-500/20 bg-blue-500/5">
          <CardContent className="py-3 text-xs text-blue-200">
            Manual Lead Mode is active. Import leads using CSV or Google Sheets and use ProspectOS as your CRM.
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant={method === "csv" ? "default" : "outline"} size="sm" onClick={() => setMethod("csv")}>
          Upload CSV
        </Button>
        <Button variant={method === "paste" ? "default" : "outline"} size="sm" onClick={() => setMethod("paste")}>
          Paste rows
        </Button>
        <Button size="sm" variant="outline" asChild>
          <a href="/samples/prospectos-leads-sample.csv" download>
            <Download className="h-3 w-3" />
            Download sample CSV
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">
            {method === "csv" ? "Upload spreadsheet" : "Paste from Google Sheets"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <p className="text-muted-foreground">
            Required columns: name, location, currentStatus, whatTheyAreLookingFor, source.
            Optional: phone, email, linkedinUrl. Blank phone/email stays blank.
            IT training export files with columns like prospect_full_name are auto-mapped.
          </p>
          {method === "csv" ? (
            <label className="flex cursor-pointer items-center gap-2 rounded border border-dashed border-white/20 p-6">
              <Upload className="h-5 w-5" />
              <span>Click to choose CSV file</span>
              <input type="file" accept=".csv" className="hidden" onChange={handleFile} />
            </label>
          ) : (
            <>
              <Textarea
                placeholder="Paste CSV header + rows from Google Sheets..."
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                className="min-h-[120px] font-mono text-[11px]"
              />
              <Button size="sm" onClick={handlePastePreview} disabled={loading}>
                Validate pasted rows
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {summary && (
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span>{summary.total} rows</span>
          <span className="text-emerald-400">{summary.valid} valid</span>
          <span className="text-amber-400">{summary.warnings} warnings</span>
          <span className="text-red-400">{summary.errors} errors</span>
          {detectedFormat === "it_training_leads" && (
            <span className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-200">
              Detected IT training leads format
            </span>
          )}
        </div>
      )}

      {preview.length > 0 ? (
        <>
          <div className="overflow-auto rounded-lg border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#141b2d] text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Location</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Issues</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row) => (
                  <tr key={row.rowIndex} className="border-t border-white/5">
                    <td className="px-3 py-2">{row.rowIndex}</td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          row.status === "valid"
                            ? "text-emerald-400"
                            : row.status === "warning"
                              ? "text-amber-400"
                              : "text-red-400"
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">{row.data.name}</td>
                    <td className="px-3 py-2">{row.data.location}</td>
                    <td className="px-3 py-2">{row.data.phone || "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {[...row.errors, ...row.warnings].join("; ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button onClick={handleCommit} disabled={loading || summary?.valid === 0}>
            {loading ? "Importing..." : `Import ${summary?.valid || 0} valid rows`}
          </Button>
        </>
      ) : (
        <EmptyState
          title="No preview yet"
          description="Upload a CSV or paste rows to validate before importing."
          action={
            <Button size="sm" variant="outline" asChild>
              <Link href="/samples/prospectos-leads-sample.csv" download>
                Download sample CSV
              </Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
