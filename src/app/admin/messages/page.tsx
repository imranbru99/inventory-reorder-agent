import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { deleteMessageAction } from "@/server/content-actions";
import { QueryFlash, CheckLabel, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("messages.read");
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div className="grid gap-4">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Office mail" title="Contact messages" lede="These notes come from the public form. They are not orders and they are not payments." />
      {rows.map((row) => (
        <article key={row.id} className={panelClass}>
          <p className="text-xs uppercase tracking-wide text-kraft-deep">{formatWhen(row.createdAt)} · {row.email}</p>
          <h2 className="font-display text-2xl">{row.subject}</h2>
          <p className="text-sm text-muted">{row.name}</p>
          <p className="mt-2 text-sm whitespace-pre-wrap">{row.message}</p>
          {can(user, "content.write") ? (
            <form action={deleteMessageAction} className="mt-3 grid gap-2">
              <input type="hidden" name="id" value={row.id} />
              <CheckLabel name="confirm" label="Remove this message." />
              <SubmitButton label="Delete message" tone="danger" />
            </form>
          ) : null}
        </article>
      ))}
    </div>
  );
}
