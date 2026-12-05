"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { confirmReceipt, dismissSuggestion, enqueueReorderScan, markSuggestionOrdered } from "@/lib/reorder";
import { requirePermission } from "@/server/session";
import {
  checkedYes,
  parseBounded,
  parseMoveReason,
  parseSkuCode,
  parseWhole,
  safeReturn,
  textValue,
} from "@/lib/validators";

function uniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function skuFields(formData: FormData) {
  const code = parseSkuCode(textValue(formData.get("code")));
  const name = parseBounded(textValue(formData.get("name")), 2, 120);
  const description = textValue(formData.get("description"));
  const unit = parseBounded(textValue(formData.get("unit")), 1, 24);
  const reorderPoint = parseWhole(textValue(formData.get("reorderPoint")), 0, 1_000_000);
  const reorderQty = parseWhole(textValue(formData.get("reorderQty")), 1, 1_000_000);
  const supplierId = textValue(formData.get("supplierId"));
  const active = formData.get("active") === "yes";
  if (description.length > 2000) return { error: "description" as const };
  if (!code) return { error: "code" as const };
  if (!name) return { error: "name" as const };
  if (!unit) return { error: "unit" as const };
  if (reorderPoint == null) return { error: "point" as const };
  if (reorderQty == null) return { error: "qty" as const };
  if (!supplierId) return { error: "supplier" as const };
  return { code, name, description, unit, reorderPoint, reorderQty, supplierId, active };
}

export async function saveSkuAction(formData: FormData) {
  const user = await requirePermission("skus.write");
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/skus");
  const id = textValue(formData.get("id"));
  const fields = skuFields(formData);
  if ("error" in fields) redirect(`${back}?error=${fields.error}`);
  const supplier = await prisma.supplier.findUnique({ where: { id: fields.supplierId } });
  if (!supplier) redirect(`${back}?error=supplier`);
  try {
    if (id) {
      const existing = await prisma.sku.findUnique({ where: { id } });
      if (!existing) redirect(`${back}?error=missing`);
      await prisma.sku.update({
        where: { id },
        data: {
          code: fields.code,
          name: fields.name,
          description: fields.description,
          unit: fields.unit,
          reorderPoint: fields.reorderPoint,
          reorderQty: fields.reorderQty,
          supplierId: fields.supplierId,
          active: fields.active,
        },
      });
      await writeAudit(user.id, "sku.update", "Sku", id, `${fields.code} saved. On-hand was not edited on this form.`);
    } else {
      const created = await prisma.sku.create({
        data: {
          code: fields.code,
          name: fields.name,
          description: fields.description,
          unit: fields.unit,
          reorderPoint: fields.reorderPoint,
          reorderQty: fields.reorderQty,
          supplierId: fields.supplierId,
          active: fields.active,
        },
      });
      await writeAudit(user.id, "sku.create", "Sku", created.id, `${fields.code} added with on-hand zero until a ledger line is posted.`);
    }
  } catch (error) {
    if (uniqueConflict(error)) redirect(`${back}?error=code-taken`);
    throw error;
  }
  redirect(`${back}?notice=sku-saved`);
}

export async function deleteSkuAction(formData: FormData) {
  const user = await requirePermission("skus.write");
  const id = textValue(formData.get("id"));
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/skus");
  if (!checkedYes(formData, "confirm")) redirect(`${back}?error=confirm-delete`);
  const sku = await prisma.sku.findUnique({ where: { id }, include: { _count: { select: { moves: true } } } });
  if (!sku) redirect(`${back}?error=missing`);
  const detail = back.startsWith("/admin") ? `/admin/skus/${sku.id}` : `/bench/skus/${sku.id}`;
  if (sku._count.moves > 0) redirect(`${detail}?error=sku-in-use`);
  await prisma.sku.delete({ where: { id } });
  await writeAudit(user.id, "sku.delete", "Sku", id, `${sku.code} deleted before any ledger line existed.`);
  const list = back.startsWith("/admin") ? "/admin/skus" : "/bench/skus";
  redirect(`${list}?notice=sku-deleted`);
}

export async function postMoveAction(formData: FormData) {
  const user = await requirePermission("moves.write");
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/moves");
  const skuId = textValue(formData.get("skuId"));
  const reason = parseMoveReason(textValue(formData.get("reason")));
  const qtyDelta = parseWhole(textValue(formData.get("qtyDelta")), -100_000, 100_000);
  const note = textValue(formData.get("note"));
  if (!reason) redirect(`${back}?error=reason`);
  if (qtyDelta == null || qtyDelta === 0) redirect(`${back}?error=delta`);
  if (note.length > 2000) redirect(`${back}?error=note`);
  const sku = await prisma.sku.findUnique({ where: { id: skuId } });
  if (!sku) redirect(`${back}?error=missing`);
  const move = await prisma.stockMove.create({
    data: { skuId, qtyDelta, reason, note, actorId: user.id },
  });
  await writeAudit(
    user.id,
    "move.create",
    "StockMove",
    move.id,
    `${sku.code} ${qtyDelta > 0 ? "+" : ""}${qtyDelta} ${sku.unit} (${reason}). On-hand is the sum of moves.`,
  );
  redirect(`${back}?notice=move-saved`);
}

function supplierFields(formData: FormData) {
  const code = parseSkuCode(textValue(formData.get("code")));
  const name = parseBounded(textValue(formData.get("name")), 2, 120);
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const leadDays = parseWhole(textValue(formData.get("leadDays") || "0"), 0, 365);
  const notes = textValue(formData.get("notes"));
  const active = formData.get("active") === "yes";
  if (!code) return { error: "code" as const };
  if (!name) return { error: "name" as const };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "email" as const };
  if (phone && (phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone))) return { error: "phone" as const };
  if (leadDays == null) return { error: "lead-days" as const };
  if (notes.length > 2000) return { error: "note" as const };
  return { code, name, email, phone, leadDays, notes, active };
}

export async function saveSupplierAction(formData: FormData) {
  const user = await requirePermission("suppliers.write");
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/suppliers");
  const id = textValue(formData.get("id"));
  const fields = supplierFields(formData);
  if ("error" in fields) redirect(`${back}?error=${fields.error}`);
  try {
    if (id) {
      const existing = await prisma.supplier.findUnique({ where: { id } });
      if (!existing) redirect(`${back}?error=missing`);
      await prisma.supplier.update({ where: { id }, data: fields });
      await writeAudit(user.id, "supplier.update", "Supplier", id, `${fields.code} saved.`);
    } else {
      const created = await prisma.supplier.create({ data: fields });
      await writeAudit(user.id, "supplier.create", "Supplier", created.id, `${fields.code} added.`);
    }
  } catch (error) {
    if (uniqueConflict(error)) redirect(`${back}?error=code-taken`);
    throw error;
  }
  redirect(`${back}?notice=supplier-saved`);
}

export async function deleteSupplierAction(formData: FormData) {
  const user = await requirePermission("suppliers.write");
  const id = textValue(formData.get("id"));
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/suppliers");
  if (!checkedYes(formData, "confirm")) redirect(`${back}?error=confirm-delete`);
  const supplier = await prisma.supplier.findUnique({ where: { id }, include: { _count: { select: { skus: true } } } });
  if (!supplier) redirect(`${back}?error=missing`);
  if (supplier._count.skus > 0) redirect(`${back}?error=supplier-in-use`);
  await prisma.supplier.delete({ where: { id } });
  await writeAudit(user.id, "supplier.delete", "Supplier", id, `${supplier.code} deleted.`);
  const list = back.startsWith("/admin") ? "/admin/suppliers" : "/bench/suppliers";
  redirect(`${list}?notice=supplier-deleted`);
}

export async function orderSuggestionAction(formData: FormData) {
  const user = await requirePermission("suggestions.write");
  const id = textValue(formData.get("id"));
  const back = safeReturn(textValue(formData.get("returnTo")), `/bench/suggestions/${id}`);
  const result = await markSuggestionOrdered(id, user.id);
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=suggestion-ordered`);
}

export async function dismissSuggestionAction(formData: FormData) {
  const user = await requirePermission("suggestions.write");
  const id = textValue(formData.get("id"));
  const back = safeReturn(textValue(formData.get("returnTo")), `/bench/suggestions/${id}`);
  const result = await dismissSuggestion(id, user.id);
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=suggestion-dismissed`);
}

export async function receiveSuggestionAction(formData: FormData) {
  const user = await requirePermission("suggestions.write");
  const id = textValue(formData.get("id"));
  const back = safeReturn(textValue(formData.get("returnTo")), `/bench/suggestions/${id}`);
  const confirmed = checkedYes(formData, "confirm");
  const result = await confirmReceipt(id, user.id, confirmed);
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  redirect(`${back}?notice=suggestion-received`);
}

export async function queueScanAction(formData: FormData) {
  const user = await requirePermission("jobs.process");
  const back = safeReturn(textValue(formData.get("returnTo")), "/bench/scan");
  const job = await enqueueReorderScan(user.id);
  await writeAudit(user.id, "reorder.queue", "Job", job.id, "REORDER_SCAN queued. Processing drafts suggestions and does not change on-hand.");
  redirect(`${back}?notice=scan-queued`);
}
