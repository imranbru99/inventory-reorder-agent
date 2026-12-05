"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { textValue, validateAddress, validatePassword, validatePersonName, validatePhone } from "@/lib/validators";

export async function profileAction(formData: FormData) {
  const user = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  if (validatePersonName(name)) redirect("/bench/profile?error=name");
  if (validatePhone(phone)) redirect("/bench/profile?error=phone");
  if (validateAddress(address)) redirect("/bench/profile?error=address");
  await prisma.user.update({ where: { id: user.id }, data: { name, phone, address } });
  await writeAudit(user.id, "profile.update", "User", user.id, `${user.email} updated their profile.`);
  redirect("/bench/profile?notice=profile-saved");
}

export async function passwordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) redirect("/bench/profile?error=password-current");
  if (validatePassword(password)) redirect("/bench/profile?error=password");
  if (password !== confirm) redirect("/bench/profile?error=password-match");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, `${user.email} changed their password.`);
  redirect("/bench/profile?notice=password-changed");
}

export async function notifyAction(formData: FormData) {
  const user = await requireUser();
  const notifyOnReorder = formData.get("notifyOnReorder") === "yes";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnReorder } });
  await writeAudit(user.id, "profile.notify", "User", user.id, `Reorder notices ${notifyOnReorder ? "on" : "off"} for ${user.email}.`);
  redirect("/bench/profile?notice=notify-saved");
}

export async function markNotificationsReadAction() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/bench/notifications?notice=notifications-read");
}
