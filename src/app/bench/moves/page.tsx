import Link from "next/link";
import { recentMoves } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatWhen, signedNumber } from "@/lib/format";
import { firstQuery, pageParam } from "@/lib/validators";
import { QueryFlash, PageHeader, Pager, StatusBadge } from "@/components/ui";
import { btnPrimary, tableClass, tableWrap } from "@/components/styles";

export default async function MovesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("skus.read");
  const query = await searchParams;
  const page = pageParam(firstQuery(query.page));
  const take = 20;
  const { rows, total } = await recentMoves((page - 1) * take, take);
  const pages = Math.max(1, Math.ceil(total / take));
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Ledger"
        title="Stock moves"
        lede="Each line changes on-hand. A confirmed receipt appears here with the reason Confirmed receipt. Ordering or dismissing a slip does not."
        action={
          can(user, "moves.write") ? (
            <Link className={btnPrimary} href="/bench/moves/new">
              Post a line
            </Link>
          ) : null
        }
      />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Code</th>
              <th className="px-3 py-3">Change</th>
              <th className="px-3 py-3">Reason</th>
              <th className="px-3 py-3">Who</th>
              <th className="px-3 py-3">Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line align-top">
                <td className="px-3 py-3 whitespace-nowrap">{formatWhen(row.createdAt)}</td>
                <td className="px-3 py-3">
                  <Link href={`/bench/skus/${row.sku.id}`}>{row.sku.code}</Link>
                </td>
                <td className="px-3 py-3 font-semibold">
                  {signedNumber(row.qtyDelta)} {row.sku.unit}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge value={row.reason} />
                </td>
                <td className="px-3 py-3">{row.actor?.name ?? "System"}</td>
                <td className="px-3 py-3 text-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} href={(next) => `/bench/moves?page=${next}`} />
    </div>
  );
}
