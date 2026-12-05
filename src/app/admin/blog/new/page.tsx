import { requirePermission } from "@/server/session";
import { savePostAction } from "@/server/content-actions";
import { QueryFlash, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("blog.write");
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Journal" title="New note" />
      <form action={savePostAction} className={`${panelClass} grid gap-4`}>
        <Field label="Title"><input className={inputClass} name="title" required /></Field>
        <Field label="Slug"><input className={inputClass} name="slug" required placeholder="counting-the-bins" /></Field>
        <Field label="Excerpt"><textarea className={`${inputClass} min-h-20 py-2`} name="excerpt" required /></Field>
        <Field label="Body"><textarea className={`${inputClass} min-h-48 py-2`} name="content" required /></Field>
        <Field label="Author"><input className={inputClass} name="authorName" required defaultValue={user.name} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" /> Published</label>
        <SubmitButton label="Save note" />
      </form>
    </div>
  );
}
