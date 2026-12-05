import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { SupplierForm } from "@/components/stock-forms";

export default async function AdminNewSupplierPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("suppliers.write");
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="New yard" title="Add a supplier" />
      <SupplierForm returnTo="/admin/suppliers" />
    </div>
  );
}
