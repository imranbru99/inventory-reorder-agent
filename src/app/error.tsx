"use client";

import { ErrorState } from "@/components/error-state";

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main">
      <ErrorState reset={reset} />
    </main>
  );
}
