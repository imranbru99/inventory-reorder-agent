import Link from "next/link";
import { recentMoves } from "@/lib/queries";
import { requirePermission } from "@/server/session";
import { formatWhen, signedNumber } from "@/lib/format";
import { firstQuery, pageParam } from "@/lib/validators";
import { PageHeader, Pager, StatusBadge } from "@/components/ui";
import { tableClass, tableWrap } from "@/components/styles";

export default async function AdminMovesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("skus.read");
  const query = await searchParams;
  const page = pageParam(firstQuery(query.page));
  const take = 25;
  const { rows, total } = await recentMoves((page - 1) * take, take);
  return (
    <div>
      <PageHeader eyebrow="Ledger" title="All stock moves" lede="Office copy of the ledger. Receipt lines appear only after a confirmed suggestion." />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Code</th>
              <th className="px-3 py-3">Change</th>
              <th className="px-3 py-3">Reason</th>
              <th className="px-3 py-3">Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line align-top">
                <td className="px-3 py-3">{formatWhen(row.createdAt)}</td>
                <td className="px-3 py-3">
                  <Link href={`/admin/skus/${row.sku.id}`}>{row.sku.code}</Link>
                </td>
                <td className="px-3 py-3">{signedNumber(row.qtyDelta)}</td>
                <td className="px-3 py-3"><StatusBadge value={row.reason} /></td>
                <td className="px-3 py-3 text-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={Math.max(1, Math.ceil(total / take))} href={(next) => `/admin/moves?page=${next}`} />
    </div>
  );
}
