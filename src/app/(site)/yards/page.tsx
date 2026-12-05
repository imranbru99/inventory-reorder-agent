import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Yards" };

export default async function YardsPage() {
  const yards = await prisma.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Supplier yards</p>
      <h1 className="mt-2 font-display text-5xl">Who the slip names.</h1>
      <p className="mt-3 max-w-2xl text-muted">
        A yard is the supplier stored on a stock code. The scan copies that yard onto a suggestion. This page is a directory, not an order form. No message here buys anything.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {yards.map((yard) => (
          <article key={yard.id} className={panelClass}>
            <p className="text-xs uppercase tracking-[0.16em] text-kraft-deep">{yard.code}</p>
            <h2 className="font-display text-3xl">{yard.name}</h2>
            <p className="mt-2 text-sm text-muted">{yard.notes}</p>
            <p className="mt-3 text-sm">Lead time {yard.leadDays} days · {yard.email}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
