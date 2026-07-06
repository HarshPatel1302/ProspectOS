"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copyToClipboard } from "@/lib/utils";

type CallScript = {
  opening: string;
  qualificationQuestions: string[];
  objectionHandling: Record<string, string>;
  courseRecommendation: string;
  closingLine: string;
  followUpNote: string;
};

export function CallScriptTab({
  script,
  onGenerate,
  loading,
}: {
  script: CallScript | null;
  onGenerate: () => void;
  loading?: boolean;
}) {
  async function copy(text: string) {
    const ok = await copyToClipboard(text);
    if (ok) toast.success("Copied to clipboard");
    else toast.error("Copy failed");
  }

  if (!script) {
    return (
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Generate a cold call script tailored to this lead and matched course.
        </p>
        <Button size="sm" onClick={onGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate Call Script"}
        </Button>
      </div>
    );
  }

  const fullScript = [
    script.opening,
    "",
    "Qualification questions:",
    ...script.qualificationQuestions.map((q, i) => `${i + 1}. ${q}`),
    "",
    script.courseRecommendation,
    "",
    script.closingLine,
    "",
    `Follow-up note: ${script.followUpNote}`,
  ].join("\n");

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => copy(fullScript)}>
          <Copy className="h-3 w-3" />
          Copy Full Script
        </Button>
      </div>

      <ScriptBlock title="30-second opening" body={script.opening} onCopy={copy} />
      <Card>
        <CardHeader className="py-2">
          <CardTitle className="text-xs">Qualification Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pb-3 text-xs text-muted-foreground">
          {script.qualificationQuestions.map((q, i) => (
            <p key={i}>{i + 1}. {q}</p>
          ))}
        </CardContent>
      </Card>
      <ScriptBlock title="Course Recommendation" body={script.courseRecommendation} onCopy={copy} />
      <ScriptBlock title="Closing Line" body={script.closingLine} onCopy={copy} />
      <Card>
        <CardHeader className="py-2">
          <CardTitle className="text-xs">Objection Handling</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pb-3 text-xs">
          {Object.entries(script.objectionHandling).map(([key, value]) => (
            <div key={key}>
              <div className="font-medium capitalize text-foreground">{key.replace(/_/g, " ")}</div>
              <div className="text-muted-foreground">{value}</div>
            </div>
          ))}
        </CardContent>
      </Card>
      <ScriptBlock title="Follow-up Note" body={script.followUpNote} onCopy={copy} />
    </div>
  );
}

function ScriptBlock({
  title,
  body,
  onCopy,
}: {
  title: string;
  body: string;
  onCopy: (text: string) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between py-2">
        <CardTitle className="text-xs">{title}</CardTitle>
        <Button size="sm" variant="ghost" onClick={() => onCopy(body)}>
          <Copy className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent className="pb-3 text-xs text-muted-foreground">{body}</CardContent>
    </Card>
  );
}
