"use client";

import { SEARCH_EXAMPLES } from "@/lib/constants";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NaturalLanguageSearchBox({
  prompt,
  onPromptChange,
  onGeneratePlan,
  loading,
}: {
  prompt: string;
  onPromptChange: (value: string) => void;
  onGeneratePlan: () => void;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Natural Language Lead Search</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder='Example: "Find 50 freshers in Kharghar looking for web developer internships"'
          className="min-h-[120px]"
        />
        <div className="flex flex-wrap gap-2">
          {SEARCH_EXAMPLES.slice(0, 3).map((example) => (
            <button
              key={example}
              onClick={() => onPromptChange(example)}
              className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-muted-foreground hover:bg-white/5 hover:text-foreground"
            >
              {example.slice(0, 60)}...
            </button>
          ))}
        </div>
        <Button onClick={onGeneratePlan} disabled={loading || !prompt.trim()}>
          {loading ? "Generating Plan..." : "Generate Search Plan"}
        </Button>
      </CardContent>
    </Card>
  );
}
