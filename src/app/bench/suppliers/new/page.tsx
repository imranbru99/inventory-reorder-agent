import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { SupplierForm } from "@/components/stock-forms";

export default async function NewSupplierPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("suppliers.write");
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="New yard" title="Add a supplier" lede="Codes point at a yard. The scan uses that link when it drafts a slip." />
      <SupplierForm returnTo="/bench/suppliers" />
    </div>
  );
}
