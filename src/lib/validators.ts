import { BUILTIN_ROLES, MOVE_REASONS, SUGGESTION_STATUSES } from "@/lib/constants";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SKU_CODE = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const ROLE_NAME = /^[A-Z][A-Z0-9_]{2,31}$/;
const MEDIA_PATH = /^\/(?:media|uploads)\/[A-Za-z0-9._-]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function firstQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/bench";
  }
  return value.slice(0, 200);
}

const RETURN_PREFIXES = ["/bench", "/admin"];

export function safeReturn(value: string, fallback: string) {
  const path = value.split("?")[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("..")) return fallback;
  const ok = RETURN_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  return ok ? value.slice(0, 240) : fallback;
}

export function landingPath(role: string, nextPath: string) {
  const fallback = role === "ADMIN" ? "/admin" : "/bench";
  if (!nextPath) return fallback;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//") || nextPath.includes("\\")) return fallback;
  if (role !== "ADMIN" && role !== "STAFF" && nextPath.startsWith("/admin")) return "/bench";
  if (nextPath === "/login" || nextPath === "/register") return fallback;
  return nextPath.slice(0, 200);
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone)) return "phone" as const;
  return null;
}

export function validateAddress(address: string) {
  if (address.length > 240) return "address" as const;
  return null;
}

export function parseBounded(value: string, min: number, max: number) {
  const text = value.trim();
  if (text.length < min || text.length > max) return null;
  return text;
}

export function parseWhole(value: string, min: number, max: number) {
  if (!/^-?\d+$/.test(value)) return null;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < min || number > max) return null;
  return number;
}

export function parseSkuCode(value: string) {
  const code = value.trim().toUpperCase();
  if (!SKU_CODE.test(code) || code.length < 3 || code.length > 32) return null;
  return code;
}

export function parseRoleName(value: string) {
  const name = value.trim().toUpperCase();
  if (!ROLE_NAME.test(name)) return null;
  return name;
}

export function parseSlug(value: string) {
  const slug = value.trim().toLowerCase();
  if (!SLUG.test(slug) || slug.length > 80) return null;
  return slug;
}

export function parseMoveReason(value: string) {
  return isOneOf(value, MOVE_REASONS) ? value : null;
}

export function parseSuggestionStatus(value: string) {
  return isOneOf(value, SUGGESTION_STATUSES) ? value : null;
}

export function parseBuiltinRole(value: string) {
  return isOneOf(value, BUILTIN_ROLES) ? value : null;
}

export function parseMediaPath(value: string) {
  if (!MEDIA_PATH.test(value) || value.length > 160) return null;
  return value;
}

export function pageParam(value: string | undefined) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 1000) return 1;
  return number;
}

export function checkedYes(formData: FormData, name: string) {
  return formData.get(name) === "yes";
}
