import { Prisma } from "@prisma/client";
import { OPEN_SUGGESTION_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/db";

export async function onHandMap(skuIds?: string[]) {
  const rows = await prisma.stockMove.groupBy({
    by: ["skuId"],
    where: skuIds && skuIds.length > 0 ? { skuId: { in: skuIds } } : undefined,
    _sum: { qtyDelta: true },
  });
  const map = new Map<string, number>();
  for (const row of rows) map.set(row.skuId, row._sum.qtyDelta ?? 0);
  return map;
}

export async function onHandFor(skuId: string) {
  const map = await onHandMap([skuId]);
  return map.get(skuId) ?? 0;
}

const skuInclude = {
  supplier: { select: { id: true, code: true, name: true, leadDays: true, active: true } },
  suggestions: {
    where: { status: { in: [...OPEN_SUGGESTION_STATUSES] } },
    orderBy: { createdAt: "desc" as const },
    take: 1,
    select: { id: true, qty: true, status: true },
  },
} satisfies Prisma.SkuInclude;

export async function listSkuRows(filter?: { q?: string; level?: "below" | "at" | "above" | "watch" }) {
  const skus = await prisma.sku.findMany({
    include: skuInclude,
    orderBy: { code: "asc" },
  });
  const hands = await onHandMap(skus.map((sku) => sku.id));
  const q = filter?.q?.trim().toLowerCase();
  return skus
    .map((sku) => {
      const onHand = hands.get(sku.id) ?? 0;
      return { ...sku, onHand, openSuggestion: sku.suggestions[0] ?? null };
    })
    .filter((sku) => {
      if (q && !sku.code.toLowerCase().includes(q) && !sku.name.toLowerCase().includes(q)) return false;
      if (filter?.level === "watch") return sku.onHand <= sku.reorderPoint;
      if (filter?.level === "below") return sku.onHand < sku.reorderPoint;
      if (filter?.level === "at") return sku.onHand === sku.reorderPoint;
      if (filter?.level === "above") return sku.onHand > sku.reorderPoint;
      return true;
    });
}

export type SkuListItem = Awaited<ReturnType<typeof listSkuRows>>[number];

export async function getSkuFile(id: string) {
  const sku = await prisma.sku.findUnique({
    where: { id },
    include: {
      supplier: true,
      moves: { orderBy: { createdAt: "asc" }, include: { actor: { select: { id: true, name: true } } } },
      suggestions: {
        orderBy: { createdAt: "desc" },
        include: { supplier: true, actedBy: { select: { name: true } }, stockMove: true },
      },
    },
  });
  if (!sku) return null;
  let running = 0;
  const ledger = sku.moves.map((move) => {
    running += move.qtyDelta;
    return { ...move, balance: running };
  });
  return { ...sku, onHand: running, ledger };
}

export async function listSuppliers() {
  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { skus: true, suggestions: true } } },
  });
  return suppliers;
}

export async function getSupplierFile(id: string) {
  return prisma.supplier.findUnique({
    where: { id },
    include: {
      skus: { orderBy: { code: "asc" } },
      suggestions: { orderBy: { createdAt: "desc" }, take: 12, include: { sku: true } },
    },
  });
}

export async function listSuggestions(status?: string) {
  const rows = await prisma.reorderSuggestion.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      sku: { select: { id: true, code: true, name: true, unit: true, reorderPoint: true, reorderQty: true } },
      supplier: { select: { id: true, name: true, code: true } },
      stockMove: { select: { id: true, qtyDelta: true } },
    },
    take: 200,
  });
  const hands = await onHandMap(rows.map((row) => row.skuId));
  return rows.map((row) => ({ ...row, onHand: hands.get(row.skuId) ?? 0 }));
}

export async function getSuggestionFile(id: string) {
  const row = await prisma.reorderSuggestion.findUnique({
    where: { id },
    include: {
      sku: true,
      supplier: true,
      actedBy: { select: { name: true, email: true } },
      stockMove: true,
    },
  });
  if (!row) return null;
  const onHand = await onHandFor(row.skuId);
  return { ...row, onHand };
}

export async function recentMoves(skip = 0, take = 25) {
  const [rows, total] = await Promise.all([
    prisma.stockMove.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        sku: { select: { id: true, code: true, name: true, unit: true } },
        actor: { select: { name: true } },
        suggestion: { select: { id: true, status: true } },
      },
    }),
    prisma.stockMove.count(),
  ]);
  return { rows, total };
}

export async function benchSnapshot() {
  const [skus, suggestionGroups, moves, jobs, suppliers] = await Promise.all([
    listSkuRows(),
    prisma.reorderSuggestion.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.stockMove.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { sku: { select: { code: true, unit: true } }, actor: { select: { name: true } } },
    }),
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.supplier.count({ where: { active: true } }),
  ]);
  const watch = skus.filter((sku) => sku.active && sku.onHand <= sku.reorderPoint);
  const counts = Object.fromEntries(suggestionGroups.map((row) => [row.status, row._count._all]));
  return { skus, watch, counts, moves, jobs, suppliers };
}
