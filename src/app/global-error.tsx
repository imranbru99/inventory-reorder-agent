"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", background: "#f4ecdf", color: "#1c1917", margin: 0 }}>
        <main id="main" style={{ maxWidth: "40rem", padding: "4rem 1.5rem" }}>
          <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", color: "#8c6740", fontSize: "0.75rem" }}>Bench error</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>The stock desk hit an unexpected error.</h1>
          <p>The page could not finish. Ledger rows stay in the local database.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ marginTop: "1rem", minHeight: "2.75rem", borderRadius: "999px", border: 0, background: "#14532d", color: "#ffffff", padding: "0.5rem 1rem" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
