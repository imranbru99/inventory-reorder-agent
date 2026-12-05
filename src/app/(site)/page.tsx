import Link from "next/link";
import { listSkuRows } from "@/lib/queries";
import { prisma } from "@/lib/db";
import { reorderEnabled } from "@/lib/settings";
import { btnKraft, btnPrimary, panelClass } from "@/components/styles";
import { formatNumber } from "@/lib/format";
import { levelLabel } from "@/lib/constants";

export default async function HomePage() {
  const [skus, quotes, plans, flag] = await Promise.all([
    listSkuRows(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
    reorderEnabled(),
  ]);
  const watch = skus.filter((sku) => sku.active && sku.onHand <= sku.reorderPoint).slice(0, 4);
  return (
    <div>
      <section className="mast">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-[1.3fr_0.7fr] md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-kraft">North shed stock desk</p>
            <h1 className="mt-3 font-display text-5xl leading-tight md:text-6xl">Count what is here. Suggest what to buy. Receive only what arrived.</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/85">
              Restock Bench stores on-hand as the sum of stock moves. A reorder scan lists every active code at or below its point and drafts a purchase slip with the code, quantity, and supplier. The shelf count does not rise until someone confirms the receipt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className={btnKraft} href="/method">
                Read the method
              </Link>
              <Link className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-semibold text-white" href="/login">
                Sign in to the bench
              </Link>
            </div>
          </div>
          <div className="ticket text-ink">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-kraft-deep">Live ledger</p>
            <p className="mt-2 font-display text-4xl">{watch.length} codes to watch</p>
            <p className="mt-2 text-sm text-muted">
              Reorder scan is {flag ? "on" : "off"}. These figures come from the seeded stock moves, not from a stored on-hand field.
            </p>
            <ul className="mt-4 grid gap-2 text-sm">
              {watch.map((sku) => (
                <li key={sku.id} className="flex items-center justify-between gap-3 border-t border-line pt-2">
                  <span className="font-semibold">{sku.code}</span>
                  <span>
                    {formatNumber(sku.onHand)} / {formatNumber(sku.reorderPoint)} · {levelLabel(sku.onHand, sku.reorderPoint)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="kraft-rule" />
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-3">
        {[
          ["Ledger", "Every opening count, recount, damage line, and confirmed receipt is a stock move. On-hand is their sum."],
          ["Scan", "REORDER_SCAN walks active codes. At or below the point, and with no open slip, it drafts the reorder quantity for that supplier."],
          ["Confirm", "Ordered and dismissed slips leave the count alone. A receipt posts a positive move only after the confirmation box is ticked."],
        ].map(([title, body]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-3xl">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl">Plans for the desk, not a cart</h2>
          <Link className="text-sm font-semibold text-forest" href="/pricing">
            See pricing
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "border-[#14532d]" : ""}`}>
              <p className="text-xs uppercase tracking-[0.16em] text-kraft-deep">{plan.name}</p>
              <p className="mt-2 font-display text-4xl">
                ${plan.price}
                <span className="text-base text-muted"> / {plan.period}</span>
              </p>
              <p className="mt-2 text-sm text-muted">{plan.description}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">There is no checkout. Ask the mill office if you want a plan turned on.</p>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className="ticket">
            <p className="text-lg leading-relaxed">“{quote.quote}”</p>
            <footer className="mt-3 text-sm text-muted">
              {quote.name}, {quote.role}
            </footer>
          </blockquote>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-8">
        <div className={`${panelClass} flex flex-wrap items-center justify-between gap-4 bg-[#14532d] text-white`}>
          <div>
            <h2 className="font-display text-3xl">The bench is local.</h2>
            <p className="mt-1 text-white/80">Passwords are hashed. Permissions live in the database. Staff cannot edit roles or delete users.</p>
          </div>
          <Link className={btnPrimary} href="/handbook">
            Open the handbook
          </Link>
        </div>
      </section>
    </div>
  );
}
