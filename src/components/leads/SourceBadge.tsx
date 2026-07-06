import { Badge } from "@/components/ui/badge";
import { LEAD_SOURCES } from "@/lib/constants";

const SOURCE_STYLES: Record<string, string> = {
  tally_form: "border-emerald-500/40 text-emerald-300",
  csv_import: "border-blue-500/40 text-blue-300",
  manual: "border-violet-500/40 text-violet-300",
  whatsapp: "border-green-500/40 text-green-300",
  instagram: "border-pink-500/40 text-pink-300",
};

export function SourceBadge({ source }: { source: string }) {
  const label = LEAD_SOURCES.find((s) => s.value === source)?.label || source;
  const style = SOURCE_STYLES[source] || "border-white/20 text-muted-foreground";
  return (
    <Badge variant="outline" className={`text-[10px] ${style}`}>
      {label}
    </Badge>
  );
}
