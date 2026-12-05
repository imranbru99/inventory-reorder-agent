"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { BUILTIN_ROLES, SETTING_REORDER } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { enqueueReorderScan } from "@/lib/reorder";
import { requirePermission } from "@/server/session";
import {
  checkedYes,
  isOneOf,
  parseBounded,
  parseRoleName,
  textValue,
  validateEmail,
  validatePassword,
  validatePersonName,
  validatePhone,
} from "@/lib/validators";

function uniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

async function activeAdminCount(exceptId?: string) {
  return prisma.user.count({
    where: {
      active: true,
      role: { name: "ADMIN" },
      id: exceptId ? { not: exceptId } : undefined,
    },
  });
}

export async function saveUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const roleId = textValue(formData.get("roleId"));
  const active = formData.get("active") === "yes";
  const password = String(formData.get("password") || "");
  if (validatePersonName(name)) redirect(`/admin/users${id ? `/${id}` : "/new"}?error=name`);
  if (validateEmail(email)) redirect(`/admin/users${id ? `/${id}` : "/new"}?error=email`);
  if (validatePhone(phone)) redirect(`/admin/users${id ? `/${id}` : "/new"}?error=phone`);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) redirect(`/admin/users${id ? `/${id}` : "/new"}?error=user-role`);
  if (actor.role !== "ADMIN" && role.name === "ADMIN") {
    redirect(`/admin/users${id ? `/${id}` : "/new"}?error=user-role`);
  }

  if (!id) {
    if (validatePassword(password)) redirect("/admin/users/new?error=password");
    try {
      const created = await prisma.user.create({
        data: { name, email, phone, roleId, active, passwordHash: await bcrypt.hash(password, 10) },
      });
      await writeAudit(actor.id, "user.create", "User", created.id, `${email} created as ${role.name}.`);
    } catch (error) {
      if (uniqueConflict(error)) redirect("/admin/users/new?error=taken");
      throw error;
    }
    redirect("/admin/users?notice=user-saved");
  }

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users?error=user-missing");
  if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") redirect(`/admin/users/${id}?error=user-admin`);
  if (actor.id === id && role.id !== existing.roleId) redirect(`/admin/users/${id}?error=user-self`);
  if (actor.id === id && !active) redirect(`/admin/users/${id}?error=user-self`);
  if (existing.role.name === "ADMIN" && (role.name !== "ADMIN" || !active)) {
    const others = await activeAdminCount(existing.id);
    if (others < 1) redirect(`/admin/users/${id}?error=user-last-admin`);
  }
  if (password && validatePassword(password)) redirect(`/admin/users/${id}?error=password`);
  try {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        roleId,
        active,
        passwordHash: password ? await bcrypt.hash(password, 10) : undefined,
      },
    });
  } catch (error) {
    if (uniqueConflict(error)) redirect(`/admin/users/${id}?error=taken`);
    throw error;
  }
  await writeAudit(actor.id, "user.update", "User", id, `${email} updated. Role ${role.name}. Active ${active ? "yes" : "no"}.`);
  redirect(`/admin/users/${id}?notice=user-saved`);
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect(`/admin/users/${id}?error=confirm-delete`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=user-self`);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users?error=user-missing");
  if (existing.role.name === "ADMIN") {
    const others = await activeAdminCount(existing.id);
    if (others < 1) redirect(`/admin/users/${id}?error=user-last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `${existing.email} deleted.`);
  redirect("/admin/users?notice=user-deleted");
}

export async function saveRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("id"));
  const description = parseBounded(textValue(formData.get("description")), 4, 280);
  if (!description) redirect(`/admin/roles/${id}?error=fields`);
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles?error=role-missing");
  const keys = formData.getAll("permission").map((value) => String(value));
  if (role.name === "ADMIN") {
    if (!keys.includes("users.delete") || !keys.includes("roles.write")) {
      redirect(`/admin/roles/${id}?error=role-admin`);
    }
  }
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
  await prisma.$transaction(async (tx) => {
    await tx.role.update({ where: { id }, data: { description } });
    await tx.rolePermission.deleteMany({ where: { roleId: id } });
    if (permissions.length > 0) {
      await tx.rolePermission.createMany({
        data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
      });
    }
  });
  await writeAudit(actor.id, "role.update", "Role", id, `${role.name} now has ${permissions.length} permissions.`);
  redirect(`/admin/roles/${id}?notice=role-saved`);
}

export async function createRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const name = parseRoleName(textValue(formData.get("name")));
  const description = parseBounded(textValue(formData.get("description")), 4, 280);
  if (!name) redirect("/admin/roles?error=role-name");
  if (!description) redirect("/admin/roles?error=fields");
  if (isOneOf(name, BUILTIN_ROLES)) redirect("/admin/roles?error=role-taken");
  try {
    const role = await prisma.role.create({ data: { name, description } });
    await writeAudit(actor.id, "role.create", "Role", role.id, `${name} created with no permissions.`);
  } catch (error) {
    if (uniqueConflict(error)) redirect("/admin/roles?error=role-taken");
    throw error;
  }
  redirect("/admin/roles?notice=role-created");
}

export async function deleteRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect(`/admin/roles/${id}?error=confirm-delete`);
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) redirect("/admin/roles?error=role-missing");
  if (isOneOf(role.name, BUILTIN_ROLES)) redirect(`/admin/roles/${id}?error=role-builtin`);
  if (role._count.users > 0) redirect(`/admin/roles/${id}?error=role-users`);
  await prisma.role.delete({ where: { id } });
  await writeAudit(actor.id, "role.delete", "Role", id, `${role.name} deleted.`);
  redirect("/admin/roles?notice=role-deleted");
}

export async function saveSettingsAction(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = parseBounded(textValue(formData.get("companyName")), 2, 80);
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const benchName = parseBounded(textValue(formData.get("benchName")), 2, 80);
  const officeAddress = parseBounded(textValue(formData.get("officeAddress")), 2, 180);
  const flag = textValue(formData.get("reorderEnabled"));
  if (!companyName || !benchName || !officeAddress) redirect("/admin/settings?error=setting");
  if (validateEmail(supportEmail)) redirect("/admin/settings?error=email");
  if (flag !== "true" && flag !== "false") redirect("/admin/settings?error=flag");
  const entries = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["benchName", benchName],
    ["officeAddress", officeAddress],
    [SETTING_REORDER, flag],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(
    actor.id,
    "settings.update",
    "Setting",
    null,
    `Bench settings saved. reorderEnabled is ${flag}.`,
  );
  redirect("/admin/settings?notice=settings-saved");
}

export async function processJobsAction(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const back = textValue(formData.get("returnTo")) === "/bench/scan" ? "/bench/scan" : "/admin/jobs";
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  redirect(`${back}?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function queueScanFromOfficeAction() {
  const actor = await requirePermission("jobs.process");
  if (!can(actor, "jobs.process")) redirect("/forbidden");
  const job = await enqueueReorderScan(actor.id);
  await writeAudit(actor.id, "reorder.queue", "Job", job.id, "REORDER_SCAN queued from the mill office.");
  redirect("/admin/jobs?notice=scan-queued");
}
