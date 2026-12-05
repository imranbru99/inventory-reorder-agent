import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSkuFile } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatNumber } from "@/lib/format";
import { QueryFlash, PageHeader } from "@/components/ui";
import { DeleteSkuForm, SkuEditor } from "@/components/stock-forms";
import { LedgerTable, LevelNote, PurchaseSlip } from "@/components/stock-views";
import { btnGhost } from "@/components/styles";

export default async function AdminSkuPage({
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
  const returnTo = `/admin/skus/${sku.id}`;
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Office code"
        title={sku.code}
        lede={sku.name}
        action={
          <Link className={btnGhost} href="/admin/skus">
            All codes
          </Link>
        }
      />
      <LevelNote onHand={sku.onHand} point={sku.reorderPoint} unit={sku.unit} />
      <p className="text-sm">
        Suggest {formatNumber(sku.reorderQty)} {sku.unit} from {sku.supplier.name}. {sku.description}
      </p>
      <LedgerTable rows={sku.ledger} />
      <div className="grid gap-4">
        {sku.suggestions.map((slip) => (
          <PurchaseSlip
            key={slip.id}
            base="/admin"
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
      {can(user, "skus.write") ? (
        <div className="grid gap-4">
          <SkuEditor returnTo={returnTo} suppliers={suppliers} sku={sku} />
          <DeleteSkuForm id={sku.id} returnTo="/admin/skus" />
        </div>
      ) : null}
    </div>
  );
}
