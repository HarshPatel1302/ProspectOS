"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoadingState } from "@/components/shared/LoadingState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ListsPage() {
  const [lists, setLists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/lists")
      .then((r) => r.json())
      .then((d) => setLists(d.lists || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState rows={6} />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">Lead Lists</h1>
        <p className="text-xs text-muted-foreground">Saved searches and lead collections</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {lists.map((list) => (
          <Card key={list.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{list.name}</CardTitle>
                <Badge variant="outline">{list.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p>{list.prompt?.slice(0, 120)}...</p>
              <div className="grid grid-cols-2 gap-2">
                <Stat label="Total" value={list.counts?.total ?? list._count?.leads} />
                <Stat label="Scored" value={list.counts?.scored} />
                <Stat label="Contacted" value={list.counts?.contacted} />
                <Stat label="Interested" value={list.counts?.interested} />
              </div>
              <Link href={`/leads?leadListId=${list.id}`} className="text-blue-400 hover:underline">
                View leads →
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded bg-white/5 px-2 py-1">
      <div className="text-[10px]">{label}</div>
      <div className="font-semibold text-foreground">{value ?? 0}</div>
    </div>
  );
}
