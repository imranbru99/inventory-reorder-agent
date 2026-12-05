import { JOB_REORDER_SCAN, OPEN_SUGGESTION_STATUSES, RECEIVE_REASON } from "@/lib/constants";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { onHandMap } from "@/lib/queries";
import { reorderEnabled } from "@/lib/settings";
import { needsReorder, receiptAllowed } from "@/lib/stock-math";

export async function applyReorderScan(actorId: string | null) {
  const enabled = await reorderEnabled();
  if (!enabled) {
    const detail = "Reorder scan is turned off (reorderEnabled is false). No purchase suggestions were drafted and on-hand was left unchanged.";
    await writeAudit(actorId, "reorder.scan_skipped", "Job", null, detail);
    return detail;
  }

  const skus = await prisma.sku.findMany({
    where: { active: true },
    include: {
      suggestions: {
        where: { status: { in: [...OPEN_SUGGESTION_STATUSES] } },
        select: { id: true },
      },
    },
    orderBy: { code: "asc" },
  });
  const hands = await onHandMap(skus.map((sku) => sku.id));
  const drafted: string[] = [];
  const alreadyOpen: string[] = [];

  for (const sku of skus) {
    const onHand = hands.get(sku.id) ?? 0;
    if (!needsReorder(onHand, sku.reorderPoint)) continue;
    if (sku.suggestions.length > 0 || sku.reorderQty < 1) {
      alreadyOpen.push(sku.code);
      continue;
    }
    await prisma.reorderSuggestion.create({
      data: {
        skuId: sku.id,
        supplierId: sku.supplierId,
        qty: sku.reorderQty,
        status: "suggested",
        note: `Drafted because on-hand ${onHand} ${sku.unit} is at or below the reorder point of ${sku.reorderPoint}.`,
      },
    });
    drafted.push(sku.code);
  }

  const detail = drafted.length
    ? `Reorder scan drafted ${drafted.length} purchase suggestion${drafted.length === 1 ? "" : "s"} (${drafted.join(", ")}). On-hand was not changed.`
    : `Reorder scan drafted no new suggestions. ${alreadyOpen.length} code${alreadyOpen.length === 1 ? "" : "s"} at or below the point already had an open slip. On-hand was not changed.`;

  if (drafted.length > 0) {
    const recipients = await prisma.user.findMany({
      where: {
        active: true,
        notifyOnReorder: true,
        role: { name: { in: ["ADMIN", "STAFF"] } },
      },
      select: { id: true },
    });
    if (recipients.length > 0) {
      await prisma.notification.createMany({
        data: recipients.map((recipient) => ({
          userId: recipient.id,
          title: "Reorder scan drafted purchase suggestions",
          body: `Codes to buy: ${drafted.join(", ")}. On-hand increases only after someone confirms receipt.`,
          href: "/bench/suggestions",
        })),
      });
    }
  }

  await writeAudit(actorId, "reorder.scan", "ReorderSuggestion", null, detail);
  return detail;
}

export async function enqueueReorderScan(createdById: string) {
  const existing = await prisma.job.findFirst({
    where: { type: JOB_REORDER_SCAN, status: "pending" },
  });
  if (existing) return existing;
  return prisma.job.create({
    data: {
      type: JOB_REORDER_SCAN,
      payload: JSON.stringify({ source: "bench" }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function confirmReceipt(suggestionId: string, actorId: string, confirmed: boolean) {
  const suggestion = await prisma.reorderSuggestion.findUnique({
    where: { id: suggestionId },
    include: { sku: true, stockMove: true },
  });
  if (!suggestion) return { ok: false as const, error: "missing" };
  if (!receiptAllowed(suggestion.status, confirmed, Boolean(suggestion.stockMove))) {
    return { ok: false as const, error: confirmed ? "status" : "confirm-receive" };
  }

  await prisma.$transaction([
    prisma.stockMove.create({
      data: {
        skuId: suggestion.skuId,
        qtyDelta: suggestion.qty,
        reason: RECEIVE_REASON,
        note: `Confirmed receipt of ${suggestion.qty} ${suggestion.sku.unit} for ${suggestion.sku.code}.`,
        actorId,
        suggestionId: suggestion.id,
      },
    }),
    prisma.reorderSuggestion.update({
      where: { id: suggestion.id },
      data: { status: "received", actedById: actorId },
    }),
  ]);

  const detail = `Confirmed receipt of ${suggestion.qty} ${suggestion.sku.unit} for ${suggestion.sku.code}. On-hand increased by that quantity.`;
  await writeAudit(actorId, "suggestion.receive", "ReorderSuggestion", suggestion.id, detail);
  return { ok: true as const, detail };
}

export async function markSuggestionOrdered(suggestionId: string, actorId: string) {
  const suggestion = await prisma.reorderSuggestion.findUnique({
    where: { id: suggestionId },
    include: { sku: true, stockMove: true },
  });
  if (!suggestion) return { ok: false as const, error: "missing" };
  if (suggestion.status !== "suggested" || suggestion.stockMove) {
    return { ok: false as const, error: "status" };
  }
  await prisma.reorderSuggestion.update({
    where: { id: suggestion.id },
    data: { status: "ordered", actedById: actorId },
  });
  const detail = `${suggestion.sku.code} marked ordered for ${suggestion.qty} ${suggestion.sku.unit}. On-hand was not changed.`;
  await writeAudit(actorId, "suggestion.order", "ReorderSuggestion", suggestion.id, detail);
  return { ok: true as const, detail };
}

export async function dismissSuggestion(suggestionId: string, actorId: string) {
  const suggestion = await prisma.reorderSuggestion.findUnique({
    where: { id: suggestionId },
    include: { sku: true, stockMove: true },
  });
  if (!suggestion) return { ok: false as const, error: "missing" };
  if ((suggestion.status !== "suggested" && suggestion.status !== "ordered") || suggestion.stockMove) {
    return { ok: false as const, error: "status" };
  }
  await prisma.reorderSuggestion.update({
    where: { id: suggestion.id },
    data: { status: "dismissed", actedById: actorId },
  });
  const detail = `${suggestion.sku.code} suggestion dismissed. On-hand was not changed.`;
  await writeAudit(actorId, "suggestion.dismiss", "ReorderSuggestion", suggestion.id, detail);
  return { ok: true as const, detail };
}
