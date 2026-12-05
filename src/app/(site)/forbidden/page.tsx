import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Not allowed</p>
      <h1 className="mt-2 font-display text-5xl">That action is outside your role.</h1>
      <p className="mt-3 text-muted">
        Readers cannot post the ledger or confirm a receipt. Staff cannot edit roles or delete users. Ask an admin if your seat on the bench should change.
      </p>
      <Link className="mt-6 inline-flex rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white" href="/bench">
        Return to the desk
      </Link>
    </div>
  );
}
