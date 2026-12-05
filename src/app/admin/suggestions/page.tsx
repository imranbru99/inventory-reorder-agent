import Link from "next/link";
import { listSuggestions } from "@/lib/queries";
import { requirePermission } from "@/server/session";
import { formatNumber, formatWhen } from "@/lib/format";
import { firstQuery } from "@/lib/validators";
import { SUGGESTION_STATUSES } from "@/lib/constants";
import { QueryFlash, PageHeader, StatusBadge } from "@/components/ui";
import { btnGhost, tableClass, tableWrap } from "@/components/styles";

export default async function AdminSuggestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("suggestions.read");
  const query = await searchParams;
  const status = firstQuery(query.status);
  const filter = status && (SUGGESTION_STATUSES as readonly string[]).includes(status) ? status : undefined;
  const rows = await listSuggestions(filter);
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Slips" title="Purchase suggestions" lede="Office view of the same slips the desk receives. Confirming still requires the tick." />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link className={btnGhost} href="/admin/suggestions">All</Link>
        {SUGGESTION_STATUSES.map((item) => (
          <Link key={item} className={btnGhost} href={`/admin/suggestions?status=${item}`}>{item}</Link>
        ))}
      </div>
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Code</th>
              <th className="px-3 py-3">Qty</th>
              <th className="px-3 py-3">Supplier</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-3 py-3">{formatWhen(row.createdAt)}</td>
                <td className="px-3 py-3 font-semibold">
                  <Link href={`/admin/suggestions/${row.id}`}>{row.sku.code}</Link>
                </td>
                <td className="px-3 py-3">{formatNumber(row.qty)} {row.sku.unit}</td>
                <td className="px-3 py-3">{row.supplier?.name ?? "—"}</td>
                <td className="px-3 py-3"><StatusBadge value={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
