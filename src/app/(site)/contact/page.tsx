import type { Metadata } from "next";
import { contactAction } from "@/server/auth-actions";
import { QueryFlash, Field } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Mill office</p>
        <h1 className="mt-2 font-display text-5xl">Write the desk.</h1>
        <p className="mt-3 text-muted">
          Questions about a plan, a yard, or how a receipt should be confirmed come here. This form does not place a purchase and it does not take payment.
        </p>
        <p className="mt-4 text-sm">
          Imran Ahmed
          <br />
          <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
          <br />
          <a href="https://github.com/imranbru99">github.com/imranbru99</a>
        </p>
      </div>
      <div>
        <QueryFlash searchParams={searchParams} />
        <form action={contactAction} className={`${panelClass} grid gap-4`}>
          <Field label="Name">
            <input className={inputClass} name="name" required autoComplete="name" />
          </Field>
          <Field label="Email">
            <input className={inputClass} name="email" type="email" required autoComplete="email" />
          </Field>
          <Field label="Subject">
            <input className={inputClass} name="subject" required />
          </Field>
          <Field label="Message">
            <textarea className={`${inputClass} min-h-36 py-2`} name="message" required />
          </Field>
          <SubmitButton label="Send to the office" />
        </form>
      </div>
    </div>
  );
}
