import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/server/auth-actions";
import { QueryFlash, Field } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { firstQuery } from "@/lib/validators";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const next = firstQuery(query.next) || "";
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Sign in</p>
        <h1 className="mt-2 font-display text-5xl">Open the stock desk.</h1>
        <p className="mt-3 text-muted">Readers can look. Staff and admin can post moves, run the scan, and confirm receipts.</p>
        <div className="ticket mt-6 text-sm">
          <p className="font-semibold">Seeded desk copies</p>
          <ul className="mt-2 grid gap-1">
            <li>admin@restock.test / Admin12345!</li>
            <li>staff@restock.test / Staff12345!</li>
            <li>user@restock.test / User12345!</li>
          </ul>
        </div>
      </div>
      <div>
        <QueryFlash searchParams={searchParams} />
        <form action={loginAction} className={`${panelClass} grid gap-4`}>
          <input type="hidden" name="next" value={next} />
          <Field label="Email">
            <input className={inputClass} name="email" type="email" required autoComplete="username" />
          </Field>
          <Field label="Password">
            <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
          </Field>
          <SubmitButton label="Sign in" />
          <p className="text-sm text-muted">
            Need a reader account? <Link href="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
