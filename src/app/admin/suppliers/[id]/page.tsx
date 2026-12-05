import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupplierFile } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { deleteSupplierAction } from "@/server/stock-actions";
import { QueryFlash, PageHeader, CheckLabel } from "@/components/ui";
import { SupplierForm } from "@/components/stock-forms";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";

export default async function AdminSupplierPage({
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
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={supplier.code} title={supplier.name} lede={`${supplier.leadDays} day lead time. ${supplier.email}`} />
      <ul className="grid gap-2 text-sm">
        {supplier.skus.map((sku) => (
          <li key={sku.id}>
            <Link className="font-semibold" href={`/admin/skus/${sku.id}`}>
              {sku.code}
            </Link>{" "}
            · {sku.name}
          </li>
        ))}
      </ul>
      {can(user, "suppliers.write") ? (
        <div className="grid gap-4">
          <SupplierForm returnTo={`/admin/suppliers/${supplier.id}`} supplier={supplier} />
          <form action={deleteSupplierAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={supplier.id} />
            <input type="hidden" name="returnTo" value={`/admin/suppliers/${supplier.id}`} />
            <CheckLabel name="confirm" label="I confirm this yard has no stock codes." />
            <SubmitButton label="Delete yard" tone="danger" />
          </form>
        </div>
      ) : null}
    </div>
  );
}
