import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Desk plans</p>
      <h1 className="mt-2 font-display text-5xl">Pay the office, not a cart.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        These prices are for the Restock Bench software. They do not buy kraft, nails, or jars. There is no checkout on this site. Write the mill office and a person turns a plan on.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "ring-2 ring-[#14532d]" : ""}`}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 font-display text-4xl">
              ${plan.price} <span className="text-base text-muted">/ {plan.period}</span>
            </p>
            <p className="mt-2 text-sm text-muted">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature} className="border-t border-line pt-2">
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="mt-6 text-sm">
        <Link className="font-semibold text-forest" href="/contact">
          Ask the mill office about a plan
        </Link>
      </p>
    </div>
  );
}
