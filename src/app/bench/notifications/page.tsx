import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { markNotificationsReadAction } from "@/server/account-actions";
import { QueryFlash, PageHeader, EmptyState } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Notices" title="Your notifications" lede="Scans that draft slips notify admin and staff who opted in." />
      {rows.some((row) => !row.read) ? (
        <form action={markNotificationsReadAction} className="mb-4">
          <SubmitButton label="Mark all read" tone="kraft" />
        </form>
      ) : null}
      <div className="grid gap-3">
        {rows.length === 0 ? <EmptyState title="No notices" body="You will see a line here when a scan drafts suggestions and your preference is on." /> : null}
        {rows.map((row) => (
          <article key={row.id} className={`${panelClass} ${row.read ? "opacity-80" : ""}`}>
            <p className="text-xs uppercase tracking-wide text-kraft-deep">{row.read ? "Read" : "Unread"} · {formatWhen(row.createdAt)}</p>
            <h2 className="font-display text-2xl">{row.title}</h2>
            <p className="mt-1 text-sm">{row.body}</p>
            {row.href ? (
              <Link className="mt-2 inline-flex text-sm font-semibold text-forest" href={row.href}>
                Open
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
