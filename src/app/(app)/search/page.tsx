"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { NaturalLanguageSearchBox } from "@/components/search/NaturalLanguageSearchBox";
import { SearchPlanPreview } from "@/components/search/SearchPlanPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { SearchPlan } from "@/types";

export default function SearchPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [plan, setPlan] = useState<SearchPlan | null>(null);
  const [approved, setApproved] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [running, setRunning] = useState(false);
  const [settings, setSettings] = useState({
    location: "Mumbai",
    leadCount: 20,
    courseTarget: "",
    source: "mock",
    requireEmail: false,
    requirePhone: false,
    minimumScore: 0,
  });

  async function generatePlan() {
    setLoadingPlan(true);
    setApproved(false);
    try {
      const res = await fetch("/api/search/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, settings }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPlan(data.searchPlan);
      toast.success(`Search plan generated (${data.source})`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate plan");
    } finally {
      setLoadingPlan(false);
    }
  }

  async function runSearch() {
    if (!plan || !approved) {
      toast.error("Approve the search plan first");
      return;
    }
    setRunning(true);
    try {
      const res = await fetch("/api/search/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, searchPlan: plan, settings }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Created ${data.leadCount} leads`);
      router.push("/leads");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Search failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Lead Search</h1>
        <p className="text-xs text-muted-foreground">
          Describe who you want to find. Review the AI search plan before running.
        </p>
      </div>

      <NaturalLanguageSearchBox
        prompt={prompt}
        onPromptChange={setPrompt}
        onGeneratePlan={generatePlan}
        loading={loadingPlan}
      />

      <Card>
        <CardHeader>
          <CardTitle>Search Settings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Setting label="Location" value={settings.location} onChange={(v) => setSettings({ ...settings, location: v })} />
          <Setting label="Lead Count" value={String(settings.leadCount)} onChange={(v) => setSettings({ ...settings, leadCount: Number(v) || 20 })} />
          <Setting label="Course Target" value={settings.courseTarget} onChange={(v) => setSettings({ ...settings, courseTarget: v })} />
          <Setting label="Source" value={settings.source} onChange={(v) => setSettings({ ...settings, source: v })} />
        </CardContent>
      </Card>

      <SearchPlanPreview plan={plan} approved={approved} onApprove={() => setApproved(true)} />

      <Button onClick={runSearch} disabled={!approved || running} size="lg">
        {running ? "Running Search..." : "Run Lead Search"}
      </Button>
    </div>
  );
}

function Setting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs text-muted-foreground">{label}</label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
