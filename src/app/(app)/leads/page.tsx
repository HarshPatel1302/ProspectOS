import { Suspense } from "react";
import LeadsPageClient from "./LeadsPageClient";
import { LoadingState } from "@/components/shared/LoadingState";

export default function LeadsPage() {
  return (
    <Suspense fallback={<LoadingState rows={10} />}>
      <LeadsPageClient />
    </Suspense>
  );
}
