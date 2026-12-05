import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/server/auth-actions";
import { QueryFlash, Field } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Reader account</p>
      <h1 className="mt-2 font-display text-5xl">Ask for a seat on the bench.</h1>
      <p className="mt-3 text-muted">New accounts are readers. An admin can later assign staff if you should post moves or confirm receipts.</p>
      <div className="mt-6">
        <QueryFlash searchParams={searchParams} />
        <form action={registerAction} className={`${panelClass} grid gap-4`}>
          <Field label="Name">
            <input className={inputClass} name="name" required autoComplete="name" />
          </Field>
          <Field label="Email">
            <input className={inputClass} name="email" type="email" required autoComplete="email" />
          </Field>
          <Field label="Password">
            <input className={inputClass} name="password" type="password" required autoComplete="new-password" minLength={8} />
          </Field>
          <Field label="Confirm password">
            <input className={inputClass} name="confirm" type="password" required autoComplete="new-password" />
          </Field>
          <SubmitButton label="Create reader account" />
          <p className="text-sm text-muted">
            Already on the desk? <Link href="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
