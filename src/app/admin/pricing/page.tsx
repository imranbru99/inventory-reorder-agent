import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { deletePlanAction, savePlanAction } from "@/server/content-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const rows = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Plans" title="Desk pricing" lede="These are software plans. The public page tells people to write the office. There is no checkout." />
      <form action={savePlanAction} className={`${panelClass} grid gap-3`}>
        <h2 className="font-display text-2xl">New plan</h2>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Price"><input className={inputClass} name="price" required placeholder="49" /></Field>
        <Field label="Period"><input className={inputClass} name="period" required defaultValue="month" /></Field>
        <Field label="Description"><input className={inputClass} name="description" required /></Field>
        <Field label="Features" hint="One feature per line.">
          <textarea className={`${inputClass} min-h-24 py-2`} name="features" required />
        </Field>
        <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={rows.length} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" value="yes" /> Highlight</label>
        <SubmitButton label="Add plan" />
      </form>
      {rows.map((row) => (
        <div key={row.id} className="grid gap-3">
          <form action={savePlanAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={row.id} />
            <Field label="Name"><input className={inputClass} name="name" required defaultValue={row.name} /></Field>
            <Field label="Price"><input className={inputClass} name="price" required defaultValue={row.price} /></Field>
            <Field label="Period"><input className={inputClass} name="period" required defaultValue={row.period} /></Field>
            <Field label="Description"><input className={inputClass} name="description" required defaultValue={row.description} /></Field>
            <Field label="Features"><textarea className={`${inputClass} min-h-24 py-2`} name="features" required defaultValue={row.features} /></Field>
            <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={row.sortOrder} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" value="yes" defaultChecked={row.highlighted} /> Highlight</label>
            <SubmitButton label="Save plan" tone="kraft" />
          </form>
          <form action={deletePlanAction} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={row.id} />
            <CheckLabel name="confirm" label="Remove this plan." />
            <SubmitButton label="Delete" tone="danger" />
          </form>
        </div>
      ))}
    </div>
  );
}
