import { Badge } from "@/components/ui/badge";

export function IntentSignalBadge({ label }: { label: string }) {
  return (
    <Badge variant="outline" className="border-blue-500/30 bg-blue-500/10 text-blue-300">
      {label}
    </Badge>
  );
}
