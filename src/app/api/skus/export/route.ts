import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { levelOf } from "@/lib/constants";
import { listSkuRows } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!can(user, "export.skus")) return NextResponse.json({ error: "CSV export is limited to the desk." }, { status: 403 });
  const rows = await listSkuRows();
  const csv = toCsv([
    ["code", "name", "unit", "supplier", "on_hand", "reorder_point", "reorder_qty", "position", "open_qty", "open_status", "active"],
    ...rows.map((row) => [
      row.code,
      row.name,
      row.unit,
      row.supplier.name,
      row.onHand,
      row.reorderPoint,
      row.reorderQty,
      levelOf(row.onHand, row.reorderPoint),
      row.openSuggestion?.qty ?? "",
      row.openSuggestion?.status ?? "",
      row.active ? "yes" : "no",
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="restock-bench-skus.csv"',
    },
  });
}
