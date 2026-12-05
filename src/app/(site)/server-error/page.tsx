import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Something went wrong" };

export default function ServerErrorPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Could not finish</p>
      <h1 className="mt-2 font-display text-5xl">The bench could not finish that request.</h1>
      <p className="mt-3 text-muted">
        If you were confirming a receipt, check the slip before you try again. A confirmed receipt is posted once. An unconfirmed attempt does not change on-hand.
      </p>
      <Link className="mt-6 inline-flex rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white" href="/">
        Back to the front
      </Link>
    </div>
  );
}
