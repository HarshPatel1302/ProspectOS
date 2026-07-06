import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProviderStatusCard({
  name,
  provider,
}: {
  name: string;
  provider: { configured?: boolean; label?: string; enabled?: boolean };
}) {
  const configured = provider.configured;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm capitalize">{provider.label || name}</CardTitle>
        <Badge
          variant="outline"
          className={configured ? "border-emerald-500/40 text-emerald-400" : "border-amber-500/40 text-amber-400"}
        >
          {configured ? "Configured" : "Not configured"}
        </Badge>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground">
        {configured
          ? "API key detected in environment."
          : `Add the ${name.toUpperCase()} API key to .env to enable.`}
        {provider.enabled === false && " Sending disabled until GMAIL_SENDING_ENABLED=true."}
      </CardContent>
    </Card>
  );
}
