export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email is already registered.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  phone: "Phone may include digits, spaces, and + ( ) . - and must be 7 to 30 characters.",
  address: "Address must be 240 characters or fewer.",
  forbidden: "Your role cannot do that.",
  missing: "That record was not found.",
  code: "Use a code of 3 to 32 letters, numbers, and hyphens.",
  "code-taken": "That code is already on the bench.",
  unit: "Enter a unit between 1 and 24 characters, such as each, box, or spool.",
  point: "Reorder point must be a whole number from 0 to 1,000,000.",
  qty: "Reorder quantity must be a whole number from 1 to 1,000,000.",
  delta: "Enter a whole quantity change from -100,000 to 100,000, other than zero.",
  reason: "Choose a ledger reason. Confirmed receipts are posted from a suggestion, not this form.",
  note: "Notes must be 2,000 characters or fewer.",
  description: "Description must be 2,000 characters or fewer.",
  supplier: "Choose a supplier yard.",
  "supplier-in-use": "Retire or move the stock codes before deleting this yard.",
  "sku-in-use": "This code has ledger lines. Retire it instead of deleting it.",
  "confirm-receive": "Tick the confirmation before receiving. On-hand stays unchanged until you do.",
  "confirm-delete": "Tick the confirmation before deleting.",
  status: "That suggestion is already closed, so the ledger was left unchanged.",
  "user-missing": "That user was not found.",
  "user-self": "You cannot delete or change the role on your own account.",
  "user-last-admin": "The bench must keep at least one active admin.",
  "user-admin": "Staff cannot edit an admin account.",
  "user-role": "Choose a role you are allowed to assign.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  title: "Enter a title between 3 and 140 characters.",
  excerpt: "Enter an excerpt between 10 and 280 characters.",
  content: "Enter the note, up to 20,000 characters.",
  quote: "Enter a quote between 10 and 400 characters.",
  price: "Enter a price label, such as 0 or 49.",
  features: "Add at least one feature, one per line.",
  setting: "Check the setting values.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  media: "Enter a media name and a mime type.",
  path: "Path must look like /media/bench-mark.svg.",
  "role-missing": "That role was not found.",
  "role-name": "Role names use 3 to 32 uppercase letters, numbers, or underscores.",
  "role-taken": "That role name already exists.",
  "role-builtin": "The admin, staff, and reader roles stay on the bench.",
  "role-admin": "The admin role must keep user deletion and role editing.",
  "role-users": "Move accounts off this role before deleting it.",
  "sort-order": "Sort order must be a whole number from 0 to 999.",
  "lead-days": "Lead time must be a whole number of days from 0 to 365.",
  flag: "The reorder flag must be on or off.",
};

export const NOTICES: Record<string, string> = {
  registered: "Account created. You can read the bench. An admin assigns a desk role when you need to post.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "notify-saved": "Notification preference saved.",
  "contact-sent": "Message received. The mill office has it on file.",
  "notifications-read": "Your notifications are marked read.",
  "sku-saved": "Stock code saved. On-hand still comes from the ledger.",
  "sku-retired": "Stock code retired. The scan skips inactive codes.",
  "sku-deleted": "Stock code deleted.",
  "move-saved": "Ledger line posted. On-hand is the new sum of moves.",
  "supplier-saved": "Supplier yard saved.",
  "supplier-deleted": "Supplier yard deleted.",
  "suggestion-ordered": "Suggestion marked ordered. On-hand was not changed.",
  "suggestion-dismissed": "Suggestion dismissed. On-hand was not changed.",
  "suggestion-received": "Receipt confirmed. On-hand increased by the suggestion quantity.",
  "scan-queued": "Reorder scan queued. Process due jobs to draft suggestions.",
  "jobs-ran": "Due jobs processed.",
  "user-saved": "Account saved.",
  "user-deleted": "Account deleted.",
  "role-saved": "Role permissions saved.",
  "role-created": "Role created with no permissions yet.",
  "role-deleted": "Role deleted.",
  "settings-saved": "Bench settings saved.",
  "post-saved": "Journal note saved.",
  "post-deleted": "Journal note deleted.",
  "content-saved": "Site content saved.",
  "content-deleted": "Site content removed.",
  "message-deleted": "Message removed.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? "Something in that request needs another look.";
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed?: string, completed?: string, failed?: string) {
  if (processed == null && completed == null && failed == null) return null;
  const p = Number(processed ?? 0);
  const c = Number(completed ?? 0);
  const f = Number(failed ?? 0);
  if (![p, c, f].every((n) => Number.isFinite(n))) return null;
  return `Processed ${p} job${p === 1 ? "" : "s"}: ${c} completed, ${f} failed.`;
}
