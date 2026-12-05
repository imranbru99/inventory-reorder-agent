import Link from "next/link";
import { listSuppliers } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { btnPrimary, tableClass, tableWrap } from "@/components/styles";

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("suppliers.read");
  const rows = await listSuppliers();
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Yards"
        title="Suppliers"
        lede="A yard is copied onto a purchase slip. Lead time is a note. The bench does not send an order."
        action={
          can(user, "suppliers.write") ? (
            <Link className={btnPrimary} href="/bench/suppliers/new">
              Add a yard
            </Link>
          ) : null
        }
      />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">Code</th>
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Lead days</th>
              <th className="px-3 py-3">Codes</th>
              <th className="px-3 py-3">Slips</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-3 py-3 font-semibold">
                  <Link href={`/bench/suppliers/${row.id}`}>{row.code}</Link>
                </td>
                <td className="px-3 py-3">{row.name}</td>
                <td className="px-3 py-3">{row.leadDays}</td>
                <td className="px-3 py-3">{row._count.skus}</td>
                <td className="px-3 py-3">{row._count.suggestions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
