import { notFound } from "next/navigation";
import { getSuggestionFile } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { PurchaseSlip } from "@/components/stock-views";

export default async function SuggestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("suggestions.read");
  const { id } = await params;
  const slip = await getSuggestionFile(id);
  if (!slip) notFound();
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Slip" title={`${slip.sku.code} suggestion`} lede="Confirm receipt only when the units are physically on the bench." />
      <PurchaseSlip
        base="/bench"
        canAct={can(user, "suggestions.write")}
        returnTo={`/bench/suggestions/${slip.id}`}
        slip={{
          id: slip.id,
          qty: slip.qty,
          status: slip.status,
          note: slip.note,
          onHand: slip.onHand,
          createdAt: slip.createdAt,
          sku: slip.sku,
          supplier: slip.supplier,
          stockMove: slip.stockMove,
        }}
      />
    </div>
  );
}
