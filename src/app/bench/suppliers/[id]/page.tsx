import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupplierFile, onHandMap } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatNumber, formatWhen } from "@/lib/format";
import { deleteSupplierAction } from "@/server/stock-actions";
import { QueryFlash, PageHeader, StatusBadge, CheckLabel } from "@/components/ui";
import { SupplierForm } from "@/components/stock-forms";
import { SubmitButton } from "@/components/submit-button";
import { panelClass, tableClass, tableWrap } from "@/components/styles";

export default async function SupplierDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("suppliers.read");
  const { id } = await params;
  const supplier = await getSupplierFile(id);
  if (!supplier) notFound();
  const hands = await onHandMap(supplier.skus.map((sku) => sku.id));
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={supplier.code} title={supplier.name} lede={supplier.notes || "No yard note yet."} />
      <p className="text-sm text-muted">
        {supplier.email || "No email"} · {supplier.phone || "No phone"} · lead time {supplier.leadDays} days
      </p>
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">Code</th>
              <th className="px-3 py-3">On-hand</th>
              <th className="px-3 py-3">Point</th>
            </tr>
          </thead>
          <tbody>
            {supplier.skus.map((sku) => (
              <tr key={sku.id} className="border-t border-line">
                <td className="px-3 py-3">
                  <Link href={`/bench/skus/${sku.id}`}>{sku.code}</Link>
                </td>
                <td className="px-3 py-3">
                  {formatNumber(hands.get(sku.id) ?? 0)} {sku.unit}
                </td>
                <td className="px-3 py-3">{formatNumber(sku.reorderPoint)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section>
        <h2 className="mb-3 font-display text-3xl">Recent slips</h2>
        <ul className="grid gap-2 text-sm">
          {supplier.suggestions.map((slip) => (
            <li key={slip.id} className="flex flex-wrap justify-between gap-2 border-t border-line pt-2">
              <Link href={`/bench/suggestions/${slip.id}`}>{slip.sku.code}</Link>
              <span>
                {formatNumber(slip.qty)} · {formatWhen(slip.createdAt)}
              </span>
              <StatusBadge value={slip.status} />
            </li>
          ))}
          {supplier.suggestions.length === 0 ? <li>No slips name this yard yet.</li> : null}
        </ul>
      </section>
      {can(user, "suppliers.write") ? (
        <div className="grid gap-4">
          <h2 className="font-display text-3xl">Edit yard</h2>
          <SupplierForm returnTo={`/bench/suppliers/${supplier.id}`} supplier={supplier} />
          <form action={deleteSupplierAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={supplier.id} />
            <input type="hidden" name="returnTo" value={`/bench/suppliers/${supplier.id}`} />
            <h2 className="font-display text-2xl">Delete yard</h2>
            <p className="text-sm text-muted">Refused while any stock code still points here.</p>
            <CheckLabel name="confirm" label="I confirm this yard has no stock codes." />
            <SubmitButton label="Delete yard" tone="danger" />
          </form>
        </div>
      ) : null}
    </div>
  );
}
