export const PERMISSIONS = [
  {
    key: "skus.read",
    name: "Read SKUs",
    description: "View codes, on-hand balances, reorder points, and the ledger.",
  },
  {
    key: "skus.write",
    name: "Edit SKUs",
    description: "Create and update stock codes, reorder points, and reorder quantities.",
  },
  {
    key: "moves.write",
    name: "Post stock moves",
    description: "Post opening counts, recounts, damage, returns, and adjustments. This does not receive a suggestion.",
  },
  {
    key: "suggestions.read",
    name: "Read suggestions",
    description: "View purchase suggestions drafted by the reorder scan.",
  },
  {
    key: "suggestions.write",
    name: "Act on suggestions",
    description: "Mark a suggestion ordered, dismiss it, or confirm receipt. Receipt is the only act that adds on-hand.",
  },
  {
    key: "suppliers.read",
    name: "Read suppliers",
    description: "View the yard list attached to stock codes.",
  },
  {
    key: "suppliers.write",
    name: "Edit suppliers",
    description: "Create and update supplier yards.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update accounts. Staff cannot change an admin account.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove accounts. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the reorder scan queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Enqueue and run REORDER_SCAN jobs.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change bench settings and the reorderEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit journal",
    description: "Publish and edit journal notes.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notifications",
    description: "View notifications across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.skus",
    name: "Export SKUs",
    description: "Download the stock register as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["skus.read", "suggestions.read", "suppliers.read"];

export const OFFICE_PERMISSIONS: PermissionKey[] = [
  "users.read",
  "users.write",
  "users.delete",
  "roles.write",
  "jobs.read",
  "jobs.process",
  "settings.write",
  "blog.write",
  "content.write",
  "notifications.read",
  "audit.read",
  "messages.read",
  "export.skus",
];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function canEnterOffice(user: { role: string; permissions: string[] }) {
  if (isDeskRole(user.role) || user.role === "ADMIN") return true;
  return OFFICE_PERMISSIONS.some((key) => can(user, key));
}
