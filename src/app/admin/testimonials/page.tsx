import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { deleteTestimonialAction, saveTestimonialAction } from "@/server/content-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Quotes" title="What clerks say" lede="Published quotes appear on the front page. They describe the desk, not a product checkout." />
      <form action={saveTestimonialAction} className={`${panelClass} grid gap-3`}>
        <h2 className="font-display text-2xl">New quote</h2>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Role"><input className={inputClass} name="role" required /></Field>
        <Field label="Quote"><textarea className={`${inputClass} min-h-24 py-2`} name="quote" required /></Field>
        <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={rows.length} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" defaultChecked /> Published</label>
        <SubmitButton label="Add quote" />
      </form>
      {rows.map((row) => (
        <div key={row.id} className="grid gap-3">
          <form action={saveTestimonialAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={row.id} />
            <Field label="Name"><input className={inputClass} name="name" required defaultValue={row.name} /></Field>
            <Field label="Role"><input className={inputClass} name="role" required defaultValue={row.role} /></Field>
            <Field label="Quote"><textarea className={`${inputClass} min-h-24 py-2`} name="quote" required defaultValue={row.quote} /></Field>
            <Field label="Sort"><input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={row.sortOrder} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" defaultChecked={row.published} /> Published</label>
            <SubmitButton label="Save quote" tone="kraft" />
          </form>
          <form action={deleteTestimonialAction} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={row.id} />
            <CheckLabel name="confirm" label="Remove this quote." />
            <SubmitButton label="Delete" tone="danger" />
          </form>
        </div>
      ))}
    </div>
  );
}
