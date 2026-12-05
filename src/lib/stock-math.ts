export function sumDeltas(deltas: number[]) {
  return deltas.reduce((sum, value) => sum + value, 0);
}

export function needsReorder(onHand: number, reorderPoint: number) {
  return onHand <= reorderPoint;
}

/** A suggestion may post stock only when a person confirms, the slip is still open, and no receipt move exists. */
export function receiptAllowed(status: string, confirmed: boolean, alreadyPosted: boolean) {
  if (!confirmed || alreadyPosted) return false;
  return status === "suggested" || status === "ordered";
}
