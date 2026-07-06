import { Suspense } from "react";
import ImportPageClient from "./ImportPageClient";
import { LoadingState } from "@/components/shared/LoadingState";

export default function ImportPage() {
  return (
    <Suspense fallback={<LoadingState rows={6} />}>
      <ImportPageClient />
    </Suspense>
  );
}
