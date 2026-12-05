export const APP_NAME = "Restock Bench";
export const JOB_REORDER_SCAN = "REORDER_SCAN";
export const SETTING_REORDER = "reorderEnabled";

export const SUGGESTION_STATUSES = ["suggested", "ordered", "received", "dismissed"] as const;
export const OPEN_SUGGESTION_STATUSES = ["suggested", "ordered"] as const;
export const MOVE_REASONS = ["opening", "adjust", "count", "damage", "return"] as const;
export const RECEIVE_REASON = "receive";
export const BUILTIN_ROLES = ["ADMIN", "STAFF", "USER"] as const;

export const STATUS_LABEL: Record<string, string> = {
  suggested: "Suggested",
  ordered: "Ordered",
  received: "Received",
  dismissed: "Dismissed",
  opening: "Opening count",
  adjust: "Adjustment",
  count: "Recount",
  damage: "Damage",
  return: "Return to shelf",
  receive: "Confirmed receipt",
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  ADMIN: "Admin",
  STAFF: "Staff",
  USER: "Reader",
  REORDER_SCAN: "Reorder scan",
};

export function labelOf(value: string) {
  return STATUS_LABEL[value] ?? value;
}

export function levelOf(onHand: number, reorderPoint: number) {
  if (onHand < reorderPoint) return "below" as const;
  if (onHand === reorderPoint) return "at" as const;
  return "above" as const;
}

export function levelLabel(onHand: number, reorderPoint: number) {
  const level = levelOf(onHand, reorderPoint);
  if (level === "below") return "Below point";
  if (level === "at") return "At point";
  return "Above point";
}
