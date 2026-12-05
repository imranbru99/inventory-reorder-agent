import { prisma } from "@/lib/db";
import { SETTING_REORDER } from "@/lib/constants";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function reorderEnabled() {
  return (await getSetting(SETTING_REORDER, "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, benchName, officeAddress] = await Promise.all([
    getSetting("companyName", "Restock Bench"),
    getSetting("supportEmail", "desk@restock.test"),
    getSetting("benchName", "North shed stock desk"),
    getSetting("officeAddress", "18 Mill Lane, Burlington, Vermont"),
  ]);
  return { companyName, supportEmail, benchName, officeAddress };
}
