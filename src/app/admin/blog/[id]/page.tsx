import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { deletePostAction, savePostAction } from "@/server/content-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={post.published ? "Published" : "Draft"} title={post.title} />
      <form action={savePostAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={post.id} />
        <Field label="Title"><input className={inputClass} name="title" required defaultValue={post.title} /></Field>
        <Field label="Slug"><input className={inputClass} name="slug" required defaultValue={post.slug} /></Field>
        <Field label="Excerpt"><textarea className={`${inputClass} min-h-20 py-2`} name="excerpt" required defaultValue={post.excerpt} /></Field>
        <Field label="Body"><textarea className={`${inputClass} min-h-48 py-2`} name="content" required defaultValue={post.content} /></Field>
        <Field label="Author"><input className={inputClass} name="authorName" required defaultValue={post.authorName} /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" defaultChecked={post.published} /> Published
        </label>
        <SubmitButton label="Save note" />
      </form>
      <form action={deletePostAction} className={`${panelClass} grid gap-3`}>
        <input type="hidden" name="id" value={post.id} />
        <CheckLabel name="confirm" label="I confirm this note should be removed." />
        <SubmitButton label="Delete note" tone="danger" />
      </form>
    </div>
  );
}
