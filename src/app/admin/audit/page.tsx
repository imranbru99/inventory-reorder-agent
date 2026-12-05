import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { firstQuery, pageParam } from "@/lib/validators";
import { PageHeader, Pager } from "@/components/ui";
import { tableClass, tableWrap } from "@/components/styles";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("audit.read");
  const query = await searchParams;
  const page = pageParam(firstQuery(query.page));
  const take = 25;
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
      include: { actor: { select: { name: true, email: true } } },
    }),
    prisma.auditLog.count(),
  ]);
  return (
    <div>
      <PageHeader eyebrow="Audit" title="What changed" lede="Sign-ins, scans, receipts, role edits, and settings land here." />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Action</th>
              <th className="px-3 py-3">Who</th>
              <th className="px-3 py-3">Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line align-top">
                <td className="px-3 py-3 whitespace-nowrap">{formatWhen(row.createdAt)}</td>
                <td className="px-3 py-3 font-semibold">{row.action}</td>
                <td className="px-3 py-3">{row.actor?.name ?? "System"}</td>
                <td className="px-3 py-3 text-muted">{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={Math.max(1, Math.ceil(total / take))} href={(next) => `/admin/audit?page=${next}`} />
    </div>
  );
}
