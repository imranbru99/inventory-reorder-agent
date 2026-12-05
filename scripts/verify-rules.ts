import { needsReorder, receiptAllowed, sumDeltas } from "../src/lib/stock-math";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

assert(sumDeltas([260, -20]) === 240, "kraft mailer balance");
assert(sumDeltas([8, -8]) === 0, "empty nail bin");
assert(sumDeltas([90, 20]) === 110, "twine with a confirmed receipt");
assert(needsReorder(9, 9) === true, "at the point is in the scan");
assert(needsReorder(4, 12) === true, "below the point is in the scan");
assert(needsReorder(10, 9) === false, "above the point is left alone");
assert(receiptAllowed("ordered", false, false) === false, "unconfirmed receipt must not post");
assert(receiptAllowed("suggested", false, false) === false, "suggested still needs confirmation");
assert(receiptAllowed("ordered", true, false) === true, "confirmed open order may post");
assert(receiptAllowed("suggested", true, false) === true, "confirmed suggestion may post");
assert(receiptAllowed("ordered", true, true) === false, "a second receipt must not post");
assert(receiptAllowed("received", true, false) === false, "closed slips stay closed");
assert(receiptAllowed("dismissed", true, false) === false, "dismissed slips do not add stock");

console.log("Restock rules hold: on-hand is a sum, the scan includes the point, and receipt needs confirmation.");
