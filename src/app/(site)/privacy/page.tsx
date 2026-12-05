import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Privacy</p>
      <h1 className="mt-2 font-display text-5xl">What this desk keeps.</h1>
      <div className="prose-bench mt-6">
        <p>
          Restock Bench runs on a local SQLite file. Accounts store a name, email, optional phone and address, a bcrypt password hash, and a role. The session is an httpOnly cookie signed with a server secret. The password itself is not stored.
        </p>
        <p>
          Stock codes, supplier yards, ledger lines, suggestions, notifications, audit rows, journal notes, and contact messages live in the same database. Contact messages are read by the mill office. They are not sold and they are not used to build a storefront profile.
        </p>
        <p>
          There is no payment form, so the desk does not collect card numbers. CSV export is limited to signed-in accounts that hold the export permission.
        </p>
        <p>
          To ask for a correction or a deletion of a contact message, write to me@imrandev.bd. Imran Ahmed maintains the project. Public source notes are at github.com/imranbru99.
        </p>
      </div>
    </article>
  );
}
