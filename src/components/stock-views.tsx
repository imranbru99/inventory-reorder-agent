import Link from "next/link";
import { levelLabel, levelOf } from "@/lib/constants";
import { formatNumber, formatWhen, signedNumber } from "@/lib/format";
import type { SkuListItem } from "@/lib/queries";
import { dismissSuggestionAction, orderSuggestionAction, receiveSuggestionAction } from "@/server/stock-actions";
import { SubmitButton } from "@/components/submit-button";
import { btnGhost, inputClass, panelClass, tableClass, tableWrap } from "@/components/styles";
import { CheckLabel, EmptyState, StatusBadge } from "@/components/ui";

export function SkuTable({
  rows,
  base,
}: {
  rows: SkuListItem[];
  base: "/bench" | "/admin";
}) {
  if (rows.length === 0) {
    return <EmptyState title="No codes on this cut" body="Try another search, or add a stock code and post an opening count." />;
  }
  return (
    <div className={tableWrap}>
      <table className={tableClass}>
        <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-3">Code</th>
            <th className="px-3 py-3">Name</th>
            <th className="px-3 py-3">On-hand</th>
            <th className="px-3 py-3">Point</th>
            <th className="px-3 py-3">Reorder qty</th>
            <th className="px-3 py-3">Supplier</th>
            <th className="px-3 py-3">Position</th>
            <th className="px-3 py-3">Open slip</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const level = levelOf(row.onHand, row.reorderPoint);
            return (
              <tr key={row.id} className="border-t border-line">
                <td className="px-3 py-3 font-semibold">
                  <Link href={`${base}/skus/${row.id}`}>{row.code}</Link>
                  {!row.active ? <span className="ml-2 text-xs text-muted">Retired</span> : null}
                </td>
                <td className="px-3 py-3">{row.name}</td>
                <td className="px-3 py-3">
                  {formatNumber(row.onHand)} {row.unit}
                </td>
                <td className="px-3 py-3">{formatNumber(row.reorderPoint)}</td>
                <td className="px-3 py-3">{formatNumber(row.reorderQty)}</td>
                <td className="px-3 py-3">{row.supplier.name}</td>
                <td className="px-3 py-3">
                  <StatusBadge value={level} />
                </td>
                <td className="px-3 py-3">
                  {row.openSuggestion ? (
                    <Link href={`${base}/suggestions/${row.openSuggestion.id}`}>
                      {row.openSuggestion.qty} · {row.openSuggestion.status}
                    </Link>
                  ) : (
                    <span className="text-muted">None</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function LevelNote({ onHand, point, unit }: { onHand: number; point: number; unit: string }) {
  return (
    <p className="text-sm text-muted">
      On-hand is {formatNumber(onHand)} {unit}. The reorder point is {formatNumber(point)}. This code is {levelLabel(onHand, point).toLowerCase()}.
    </p>
  );
}

type Slip = {
  id: string;
  qty: number;
  status: string;
  note: string;
  onHand: number;
  createdAt: Date;
  sku: { id: string; code: string; name: string; unit: string; reorderPoint: number; reorderQty: number };
  supplier: { id: string; name: string; code: string } | null;
  stockMove: { id: string; qtyDelta?: number } | null;
};

export function PurchaseSlip({
  slip,
  canAct,
  returnTo,
  base,
}: {
  slip: Slip;
  canAct: boolean;
  returnTo: string;
  base: "/bench" | "/admin";
}) {
  const open = slip.status === "suggested" || slip.status === "ordered";
  return (
    <article className="ticket">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Purchase suggestion</p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-4xl">{slip.sku.code}</h2>
          <p className="text-muted">{slip.sku.name}</p>
        </div>
        <StatusBadge value={slip.status} />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Buy</dt>
          <dd className="font-display text-3xl">
            {formatNumber(slip.qty)} <span className="text-lg">{slip.sku.unit}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Supplier</dt>
          <dd className="text-lg font-semibold">{slip.supplier?.name ?? "No yard on the slip"}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">On-hand now</dt>
          <dd>
            {formatNumber(slip.onHand)} {slip.sku.unit} · point {formatNumber(slip.sku.reorderPoint)}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-muted">Drafted</dt>
          <dd>{formatWhen(slip.createdAt)}</dd>
        </div>
      </dl>
      {slip.note ? <p className="mt-4 text-sm leading-relaxed">{slip.note}</p> : null}
      <p className="mt-4 text-sm text-muted">
        Marking this ordered or dismissing it leaves the ledger alone. On-hand increases only when you confirm the goods are on the bench.
      </p>
      <p className="mt-2 text-sm">
        <Link className="font-semibold text-forest" href={`${base}/skus/${slip.sku.id}`}>
          Open the stock code
        </Link>
      </p>
      {slip.stockMove ? (
        <p className="mt-3 text-sm text-ok">A confirmed receipt of {formatNumber(slip.stockMove.qtyDelta ?? slip.qty)} is already on the ledger.</p>
      ) : null}
      {canAct && open ? (
        <div className="mt-5 grid gap-4 border-t border-dashed border-line pt-4">
          {slip.status === "suggested" ? (
            <form action={orderSuggestionAction} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="id" value={slip.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <SubmitButton label="Mark ordered" tone="kraft" />
              <span className="text-sm text-muted">Does not change on-hand.</span>
            </form>
          ) : null}
          <form action={receiveSuggestionAction} className="grid gap-3">
            <input type="hidden" name="id" value={slip.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <CheckLabel name="confirm" label="I confirm these units are on the bench. Add the suggestion quantity to on-hand." />
            <div>
              <SubmitButton label="Receive and post the ledger line" />
            </div>
          </form>
          <form action={dismissSuggestionAction} className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={slip.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <SubmitButton label="Dismiss slip" tone="danger" />
            <span className="text-sm text-muted">Does not change on-hand.</span>
          </form>
        </div>
      ) : null}
    </article>
  );
}

export function LedgerTable({
  rows,
}: {
  rows: Array<{
    id: string;
    createdAt: Date;
    reason: string;
    qtyDelta: number;
    note: string;
    balance: number;
    actor: { name: string } | null;
  }>;
}) {
  if (rows.length === 0) {
    return <EmptyState title="No ledger lines" body="On-hand is zero until someone posts an opening count or confirms a receipt." />;
  }
  return (
    <div className={tableWrap}>
      <table className={tableClass}>
        <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-3">When</th>
            <th className="px-3 py-3">Reason</th>
            <th className="px-3 py-3">Change</th>
            <th className="px-3 py-3">Balance</th>
            <th className="px-3 py-3">Who</th>
            <th className="px-3 py-3">Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-line align-top">
              <td className="px-3 py-3 whitespace-nowrap">{formatWhen(row.createdAt)}</td>
              <td className="px-3 py-3">
                <StatusBadge value={row.reason} />
              </td>
              <td className="px-3 py-3 font-semibold">{signedNumber(row.qtyDelta)}</td>
              <td className="px-3 py-3">{formatNumber(row.balance)}</td>
              <td className="px-3 py-3">{row.actor?.name ?? "System"}</td>
              <td className="px-3 py-3 text-muted">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SearchStrip({ action, q, children }: { action: string; q?: string; children?: React.ReactNode }) {
  return (
    <form action={action} className="mb-4 flex flex-wrap items-end gap-2">
      <label className="grid gap-1 text-sm">
        <span className="font-semibold">Search</span>
        <input className={`${inputClass} w-64`} name="q" defaultValue={q} placeholder="Code or name" />
      </label>
      {children}
      <button className={btnGhost} type="submit">
        Filter
      </button>
    </form>
  );
}

export function StatGrid({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className={panelClass}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-kraft-deep">{item.label}</p>
          <p className="mt-2 font-display text-4xl">{item.value}</p>
          {item.hint ? <p className="mt-1 text-sm text-muted">{item.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}
