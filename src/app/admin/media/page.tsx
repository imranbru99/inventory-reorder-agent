import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { deleteMediaAction, saveMediaAction } from "@/server/content-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Media" title="Registered files" lede="Paths point at files under /media or /uploads. The register does not upload a binary by itself." />
      <form action={saveMediaAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Path"><input className={inputClass} name="path" required placeholder="/media/bench-mark.svg" /></Field>
        <Field label="Mime"><input className={inputClass} name="mime" required placeholder="image/svg+xml" /></Field>
        <Field label="Note"><input className={inputClass} name="note" /></Field>
        <SubmitButton label="Add media row" />
      </form>
      <div className="grid gap-3">
        {rows.map((row) => (
          <form key={row.id} action={saveMediaAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={row.id} />
            <Field label="Name"><input className={inputClass} name="name" required defaultValue={row.name} /></Field>
            <Field label="Path"><input className={inputClass} name="path" required defaultValue={row.path} /></Field>
            <Field label="Mime"><input className={inputClass} name="mime" required defaultValue={row.mime} /></Field>
            <Field label="Note"><input className={inputClass} name="note" defaultValue={row.note} /></Field>
            <SubmitButton label="Save" tone="kraft" />
          </form>
        ))}
        {rows.map((row) => (
          <form key={`${row.id}-delete`} action={deleteMediaAction} className="flex flex-wrap items-center gap-3 text-sm">
            <input type="hidden" name="id" value={row.id} />
            <CheckLabel name="confirm" label={`Delete ${row.name}`} />
            <SubmitButton label="Delete" tone="danger" />
          </form>
        ))}
      </div>
    </div>
  );
}
