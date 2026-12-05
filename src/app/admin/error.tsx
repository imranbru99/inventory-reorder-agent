"use client";

import { ErrorState } from "@/components/error-state";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState reset={reset} title="The mill office could not finish that screen." />;
}
