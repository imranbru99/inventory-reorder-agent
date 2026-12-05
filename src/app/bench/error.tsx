"use client";

import { ErrorState } from "@/components/error-state";

export default function BenchError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState reset={reset} title="The stock desk could not finish that screen." />;
}
