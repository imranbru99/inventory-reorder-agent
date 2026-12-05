import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSkuFile } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatNumber } from "@/lib/format";
import { QueryFlash, PageHeader, StatusBadge } from "@/components/ui";
import { DeleteSkuForm, MoveForm, SkuEditor } from "@/components/stock-forms";
import { LedgerTable, LevelNote, PurchaseSlip } from "@/components/stock-views";
import { btnGhost } from "@/components/styles";

export default async function BenchSkuPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("skus.read");
  const { id } = await params;
  const sku = await getSkuFile(id);
  if (!sku) notFound();
  const suppliers = await prisma.supplier.findMany({ orderBy: { name: "asc" } });
  const skus = await prisma.sku.findMany({ orderBy: { code: "asc" }, select: { id: true, code: true, name: true } });
  const returnTo = `/bench/skus/${sku.id}`;
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow={sku.unit}
        title={sku.code}
        lede={sku.name}
        action={
          <Link className={btnGhost} href="/bench/skus">
            All codes
          </Link>
        }
      />
      <LevelNote onHand={sku.onHand} point={sku.reorderPoint} unit={sku.unit} />
      <p className="text-sm">
        Reorder quantity {formatNumber(sku.reorderQty)} {sku.unit} from {sku.supplier.name}. {sku.description}
      </p>
      {!sku.active ? <StatusBadge value="dismissed" /> : null}
      <h2 className="font-display text-3xl">Ledger</h2>
      <LedgerTable rows={sku.ledger} />
      <h2 className="font-display text-3xl">Suggestions</h2>
      <div className="grid gap-4">
        {sku.suggestions.length === 0 ? <p className="text-sm text-muted">No slips yet for this code.</p> : null}
        {sku.suggestions.map((slip) => (
          <PurchaseSlip
            key={slip.id}
            base="/bench"
            canAct={can(user, "suggestions.write")}
            returnTo={returnTo}
            slip={{
              id: slip.id,
              qty: slip.qty,
              status: slip.status,
              note: slip.note,
              onHand: sku.onHand,
              createdAt: slip.createdAt,
              sku: {
                id: sku.id,
                code: sku.code,
                name: sku.name,
                unit: sku.unit,
                reorderPoint: sku.reorderPoint,
                reorderQty: sku.reorderQty,
              },
              supplier: slip.supplier ? { id: slip.supplier.id, name: slip.supplier.name, code: slip.supplier.code } : null,
              stockMove: slip.stockMove ? { id: slip.stockMove.id, qtyDelta: slip.stockMove.qtyDelta } : null,
            }}
          />
        ))}
      </div>
      {can(user, "moves.write") ? (
        <div>
          <h2 className="mb-3 font-display text-3xl">Post a move</h2>
          <MoveForm returnTo={returnTo} skus={skus} presetSkuId={sku.id} />
        </div>
      ) : null}
      {can(user, "skus.write") ? (
        <div className="grid gap-4">
          <h2 className="font-display text-3xl">Edit the code</h2>
          <SkuEditor returnTo={returnTo} suppliers={suppliers} sku={sku} />
          <DeleteSkuForm id={sku.id} returnTo="/bench/skus" />
        </div>
      ) : null}
    </div>
  );
}
