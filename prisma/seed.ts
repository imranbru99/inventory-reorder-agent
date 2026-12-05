import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

const prisma = new PrismaClient();

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.stockMove.deleteMany();
  await prisma.reorderSuggestion.deleteMany();
  await prisma.sku.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of the bench, including roles, user deletion, settings, and the reorder flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Runs the stock desk, the scan, and confirmed receipts. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Reader. Can see codes, yards, and slips. Cannot post moves, scan, or confirm a receipt.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff seed still has role editing or user deletion.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@restock.test",
      passwordHash: adminHash,
      name: "Helen Cho",
      phone: "802-555-0142",
      address: "18 Mill Lane, Burlington, Vermont",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@restock.test",
      passwordHash: staffHash,
      name: "Owen Marsh",
      phone: "802-555-0177",
      address: "18 Mill Lane, Burlington, Vermont",
      roleId: staffRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "user@restock.test",
      passwordHash: userHash,
      name: "Priya Sen",
      phone: "802-555-0194",
      address: "Reader desk, 18 Mill Lane, Burlington, Vermont",
      roleId: userRole.id,
    },
  });

  const northline = await prisma.supplier.create({
    data: {
      code: "NORTHLINE",
      name: "Northline Timber Co",
      email: "buyer@northline.test",
      phone: "802-555-2201",
      leadDays: 6,
      notes: "Kraft sheet, mailers, twine, and small crates. Lead time is a note for the buyer, not a promise the scan waits on.",
    },
  });
  const harbor = await prisma.supplier.create({
    data: {
      code: "HARBOR",
      name: "Harbor Glassworks",
      email: "desk@harborglass.test",
      phone: "802-555-2208",
      leadDays: 9,
      notes: "Eight-ounce jars and candle wick. The yard does not take a web order from this bench.",
    },
  });
  const millwick = await prisma.supplier.create({
    data: {
      code: "MILLWICK",
      name: "Mill & Wick Hardware",
      email: "orders@millwick.test",
      phone: "802-555-2214",
      leadDays: 4,
      notes: "Finish nails, stamp ink, hinges, and oak slats.",
    },
  });
  const fieldstone = await prisma.supplier.create({
    data: {
      code: "FIELDSTONE",
      name: "Fieldstone Packaging",
      email: "hello@fieldstone.test",
      phone: "802-555-2220",
      leadDays: 5,
      notes: "Bin labels and kraft packing tape.",
    },
  });

  const yards: Record<string, string> = {
    NORTHLINE: northline.id,
    HARBOR: harbor.id,
    MILLWICK: millwick.id,
    FIELDSTONE: fieldstone.id,
  };

  const catalog: Array<{
    code: string;
    name: string;
    description: string;
    unit: string;
    reorderPoint: number;
    reorderQty: number;
    supplier: string;
    expect: number;
    moves: Array<{ qtyDelta: number; reason: string; note: string }>;
  }> = [
    {
      code: "RB-KRAFT-12",
      name: "Kraft mailer, 12 inch",
      description: "Gusseted kraft mailer for flat bench kits leaving the north shed.",
      unit: "sleeve",
      reorderPoint: 80,
      reorderQty: 200,
      supplier: "NORTHLINE",
      expect: 240,
      moves: [
        { qtyDelta: 260, reason: "opening", note: "Opening count for the March mailer bay." },
        { qtyDelta: -20, reason: "damage", note: "Crushed sleeves pulled off the shelf." },
      ],
    },
    {
      code: "RB-OAK-SLAT",
      name: "Oak bench slat",
      description: "Planed oak slat used on the short bench build.",
      unit: "each",
      reorderPoint: 20,
      reorderQty: 40,
      supplier: "MILLWICK",
      expect: 64,
      moves: [{ qtyDelta: 64, reason: "opening", note: "Opening count in the oak rack." }],
    },
    {
      code: "RB-TWINE-8",
      name: "Cotton twine spool",
      description: "Eight-ply cotton twine for bundling kraft packs.",
      unit: "spool",
      reorderPoint: 30,
      reorderQty: 60,
      supplier: "NORTHLINE",
      expect: 90,
      moves: [{ qtyDelta: 90, reason: "opening", note: "Opening count before the April receipt." }],
    },
    {
      code: "RB-LABEL-W",
      name: "White bin label",
      description: "Blank white labels for the code bins along the bench.",
      unit: "pack",
      reorderPoint: 150,
      reorderQty: 300,
      supplier: "FIELDSTONE",
      expect: 500,
      moves: [{ qtyDelta: 500, reason: "opening", note: "Opening count, label drawer." }],
    },
    {
      code: "RB-GLASS-8",
      name: "Eight-ounce jar",
      description: "Clear jar packed by the case for the wick bench.",
      unit: "case",
      reorderPoint: 60,
      reorderQty: 120,
      supplier: "HARBOR",
      expect: 180,
      moves: [
        { qtyDelta: 200, reason: "opening", note: "Opening count in the glass aisle." },
        { qtyDelta: -20, reason: "damage", note: "Chipped cases written off." },
      ],
    },
    {
      code: "RB-HINGE-B",
      name: "Brass butt hinge",
      description: "Pair of brass hinges for the small cabinet run.",
      unit: "pair",
      reorderPoint: 24,
      reorderQty: 48,
      supplier: "MILLWICK",
      expect: 40,
      moves: [{ qtyDelta: 40, reason: "opening", note: "Opening count, hinge tin." }],
    },
    {
      code: "RB-FOREST-INK",
      name: "Forest stamp ink",
      description: "Green stamp ink for the bench mark on packed mailers.",
      unit: "bottle",
      reorderPoint: 12,
      reorderQty: 24,
      supplier: "MILLWICK",
      expect: 4,
      moves: [
        { qtyDelta: 18, reason: "opening", note: "Opening count, stamp drawer." },
        { qtyDelta: -14, reason: "damage", note: "Dried bottles pulled from the drawer." },
      ],
    },
    {
      code: "RB-NAIL-6D",
      name: "Finish nail box",
      description: "Six-penny finish nails for the oak bench.",
      unit: "box",
      reorderPoint: 8,
      reorderQty: 20,
      supplier: "MILLWICK",
      expect: 0,
      moves: [
        { qtyDelta: 8, reason: "opening", note: "Opening count, nail bin." },
        { qtyDelta: -8, reason: "count", note: "Bin counted empty after the oak bench job." },
      ],
    },
    {
      code: "RB-TAPE-K",
      name: "Kraft packing tape",
      description: "Paper tape for sealing mailers without plastic film.",
      unit: "roll",
      reorderPoint: 15,
      reorderQty: 36,
      supplier: "FIELDSTONE",
      expect: 6,
      moves: [
        { qtyDelta: 22, reason: "opening", note: "Opening count, tape peg." },
        { qtyDelta: -16, reason: "adjust", note: "Sixteen rolls moved to the packing table and written off the peg." },
      ],
    },
    {
      code: "RB-WICK-4",
      name: "Candle wick spool",
      description: "Four-inch wick for the jar bench.",
      unit: "spool",
      reorderPoint: 10,
      reorderQty: 16,
      supplier: "HARBOR",
      expect: 2,
      moves: [{ qtyDelta: 2, reason: "opening", note: "Opening count, wick peg. Already under the point." }],
    },
    {
      code: "RB-CRATE-S",
      name: "Small crate",
      description: "Small pine crate for mixed hardware leaving the shed.",
      unit: "each",
      reorderPoint: 9,
      reorderQty: 12,
      supplier: "NORTHLINE",
      expect: 9,
      moves: [{ qtyDelta: 9, reason: "opening", note: "Opening count sits exactly on the reorder point." }],
    },
    {
      code: "RB-PAPER-K",
      name: "Kraft sheet roll",
      description: "Roll of kraft sheet for wrapping oak slats.",
      unit: "roll",
      reorderPoint: 6,
      reorderQty: 10,
      supplier: "NORTHLINE",
      expect: 3,
      moves: [{ qtyDelta: 3, reason: "opening", note: "Opening count, paper rack." }],
    },
  ];

  const skuIds: Record<string, { id: string; supplierId: string; unit: string }> = {};
  for (const item of catalog) {
    const sku = await prisma.sku.create({
      data: {
        code: item.code,
        name: item.name,
        description: item.description,
        unit: item.unit,
        reorderPoint: item.reorderPoint,
        reorderQty: item.reorderQty,
        supplierId: yards[item.supplier],
      },
    });
    for (const move of item.moves) {
      await prisma.stockMove.create({
        data: {
          skuId: sku.id,
          qtyDelta: move.qtyDelta,
          reason: move.reason,
          note: move.note,
          actorId: move.reason === "opening" ? admin.id : staff.id,
        },
      });
    }
    const sum = await prisma.stockMove.aggregate({ where: { skuId: sku.id }, _sum: { qtyDelta: true } });
    const onHand = sum._sum.qtyDelta ?? 0;
    if (onHand !== item.expect) throw new Error(`${item.code} on-hand ${onHand} !== ${item.expect}`);
    skuIds[item.code] = { id: sku.id, supplierId: yards[item.supplier], unit: item.unit };
  }

  const twineSlip = await prisma.reorderSuggestion.create({
    data: {
      skuId: skuIds["RB-TWINE-8"].id,
      supplierId: skuIds["RB-TWINE-8"].supplierId,
      qty: 20,
      status: "received",
      note: "April twine buy. Receipt was confirmed on the bench, so the ledger gained 20 spools.",
      actedById: staff.id,
    },
  });
  await prisma.stockMove.create({
    data: {
      skuId: skuIds["RB-TWINE-8"].id,
      qtyDelta: 20,
      reason: "receive",
      note: "Confirmed receipt of 20 spools for RB-TWINE-8.",
      actorId: staff.id,
      suggestionId: twineSlip.id,
    },
  });
  const twineSum = await prisma.stockMove.aggregate({
    where: { skuId: skuIds["RB-TWINE-8"].id },
    _sum: { qtyDelta: true },
  });
  if ((twineSum._sum.qtyDelta ?? 0) !== 110) throw new Error("Twine on-hand should be 110 after the confirmed receipt.");

  await prisma.reorderSuggestion.create({
    data: {
      skuId: skuIds["RB-GLASS-8"].id,
      supplierId: skuIds["RB-GLASS-8"].supplierId,
      qty: 120,
      status: "dismissed",
      note: "Spring jar buy was declined after a recount showed the aisle was still above the point. No receipt was posted.",
      actedById: admin.id,
    },
  });

  const nailSlip = await prisma.reorderSuggestion.create({
    data: {
      skuId: skuIds["RB-NAIL-6D"].id,
      supplierId: skuIds["RB-NAIL-6D"].supplierId,
      qty: 20,
      status: "ordered",
      note: "Purchase drafted for Mill & Wick. On-hand stays at zero until someone confirms the boxes are on the bench.",
      actedById: staff.id,
    },
  });
  const nailMove = await prisma.stockMove.findFirst({ where: { suggestionId: nailSlip.id } });
  if (nailMove) throw new Error("The ordered nail slip must not have a receipt move.");

  const watch = ["RB-FOREST-INK", "RB-NAIL-6D", "RB-TAPE-K", "RB-WICK-4", "RB-CRATE-S", "RB-PAPER-K"];
  for (const code of watch) {
    const sku = await prisma.sku.findUnique({ where: { code } });
    if (!sku) throw new Error(`Missing ${code}`);
    const sum = await prisma.stockMove.aggregate({ where: { skuId: sku.id }, _sum: { qtyDelta: true } });
    const onHand = sum._sum.qtyDelta ?? 0;
    if (onHand > sku.reorderPoint) throw new Error(`${code} should be at or below its point.`);
  }

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Restock Bench" },
      { key: "supportEmail", value: "desk@restock.test" },
      { key: "benchName", value: "North shed stock desk" },
      { key: "officeAddress", value: "18 Mill Lane, Burlington, Vermont" },
      { key: "reorderEnabled", value: "true" },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Bench mark",
      path: "/media/bench-mark.svg",
      mime: "image/svg+xml",
      note: "Forest stamp used on the masthead.",
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "on-hand-is-a-ledger",
        title: "On-hand is a ledger, not a stored number",
        excerpt: "The bench adds stock moves. It does not keep a second quantity that clerks can type over.",
        authorName: "Helen Cho",
        published: true,
        content: article([
          "A stock code on Restock Bench has a reorder point and a reorder quantity. It does not have an on-hand field. On-hand is the sum of every stock move posted against that code.",
          "An opening count is a move. A recount is a move. Damage, a return to the shelf, and a confirmed receipt are moves. If the nail bin opened at eight and was counted down by eight, the balance is zero because the lines add to zero.",
          "That rule keeps the desk honest. Nobody updates a quantity in one screen and forgets the history that got them there. The code page shows the running balance so the last line matches the sum.",
        ]),
      },
      {
        slug: "confirm-before-the-count",
        title: "Confirm the receipt before the count moves",
        excerpt: "A purchase suggestion names the code, the quantity, and the supplier. It does not pretend the goods are here.",
        authorName: "Owen Marsh",
        published: true,
        content: article([
          "When a code sits at or below its reorder point, the scan can draft a slip. The slip carries the reorder quantity and the yard stored on the code. Marking that slip ordered tells the next clerk the buy was placed. It does not add a single unit.",
          "Receiving is a separate act. The form asks you to tick a confirmation that the units are on the bench. Only that tick posts a positive stock move and closes the slip as received. Submit the form without the tick and the ledger stays where it was.",
          "Dismissing a slip is the same kind of quiet act. The suggestion closes. On-hand does not change. If the code is still at or below the point, a later scan can draft a new slip.",
        ]),
      },
      {
        slug: "reorder-points-for-a-small-mill",
        title: "Reorder points for a small mill",
        excerpt: "Set the point where you still have time to buy, and set the quantity to the amount you actually want on the slip.",
        authorName: "Priya Sen",
        published: true,
        content: article([
          "The reorder point is the balance that should pull a code into the scan. Include the point itself. A crate count of nine against a point of nine is ready for a suggestion, not a day late.",
          "The reorder quantity is what the slip should say to buy. It is not added to the shelf when the slip is drafted. Kraft mailers might suggest two hundred sleeves while the shelf still holds two hundred forty. Finish nails might suggest twenty boxes while the bin is empty.",
          "Lead time on a yard is a reminder for the buyer. The scan does not wait those days, and it does not send the yard a purchase order. The slip stays on the bench until a person acts.",
        ]),
      },
      {
        slug: "counting-the-nail-bins",
        title: "Counting the nail bins after a bench build",
        excerpt: "A draft note about the empty finish-nail bin and the ordered slip that is waiting for a confirmed receipt.",
        authorName: "Owen Marsh",
        published: false,
        content: article([
          "The oak bench job emptied the six-penny nail bin. The ledger shows an opening eight and a recount of minus eight, so on-hand is zero. An ordered slip for twenty boxes is already open with Mill & Wick.",
          "This note stays a draft until the boxes are on the bench and the receipt is confirmed. Until then the public journal does not need the play-by-play.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Lena Ortiz",
        role: "Buyer, Field & Fir",
        quote: "We stopped typing a fresh on-hand into the sheet. The bench adds the receipt only after I tick the confirmation.",
        sortOrder: 0,
      },
      {
        name: "Marcus Hale",
        role: "Mill lead, North Shed",
        quote: "The scan drafts the slip with the supplier and the reorder quantity. It does not pretend the goods are here.",
        sortOrder: 1,
      },
      {
        name: "Adele Brooks",
        role: "Owner, Paper Yard",
        quote: "Staff can run the desk. They cannot delete a user or rewrite roles. That split is the part I wanted.",
        sortOrder: 2,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Shed",
        price: "0",
        period: "month",
        description: "One bench for a single clerk who runs scans by hand.",
        features: "Stock ledger\nReorder points and quantities\nManual reorder scan\nSuggestion slips",
        highlighted: false,
        sortOrder: 0,
      },
      {
        name: "Yard",
        price: "49",
        period: "month",
        description: "The desk plus export and notices for a small buying team.",
        features: "Everything in Shed\nCSV export of the register\nReorder notices\nSupplier yards",
        highlighted: true,
        sortOrder: 1,
      },
      {
        name: "Mill",
        price: "149",
        period: "month",
        description: "Roles, the audit trail, and the reorder flag for more than one clerk.",
        features: "Everything in Yard\nAdmin, staff, and reader roles\nAudit log\nreorderEnabled flag",
        highlighted: false,
        sortOrder: 2,
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Jonah Ellis",
      email: "jonah@fieldandfir.test",
      subject: "Reorder quantity for kraft mailers",
      message:
        "The twelve-inch mailer still shows a healthy on-hand, and I want to confirm the reorder quantity of 200 sleeves is what the slip would draft if we ever fell to the point. This is a question, not an order.",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        title: "Six codes sit at or below the reorder point",
        body: "Ink, finish nails, kraft tape, wick, small crates, and kraft sheet are at or below the point. Nails already have an ordered slip. Run a scan when you want drafts for the rest.",
        href: "/bench/low",
      },
      {
        userId: staff.id,
        title: "Finish nails are ordered and not received",
        body: "RB-NAIL-6D is on an ordered slip for 20 boxes. On-hand stays at zero until you confirm the receipt.",
        href: "/bench/receive",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: admin.id,
        action: "seed.ledger",
        entity: "StockMove",
        detail: "Opening ledger posted. On-hand for each code is the sum of its moves.",
      },
      {
        actorId: staff.id,
        action: "suggestion.receive",
        entity: "ReorderSuggestion",
        entityId: twineSlip.id,
        detail: "Confirmed receipt of 20 spools for RB-TWINE-8. On-hand increased by that quantity.",
      },
      {
        actorId: staff.id,
        action: "suggestion.order",
        entity: "ReorderSuggestion",
        entityId: nailSlip.id,
        detail: "RB-NAIL-6D marked ordered for 20 boxes. On-hand was not changed.",
      },
    ],
  });

  await prisma.job.create({
    data: {
      type: "REORDER_SCAN",
      payload: JSON.stringify({ source: "seed-history" }),
      status: "completed",
      attempts: 1,
      result: "Earlier scan left RB-NAIL-6D ordered and did not change on-hand. Codes still above the point were skipped.",
      createdById: admin.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "REORDER_SCAN",
      payload: JSON.stringify({ source: "seed" }),
      status: "pending",
      createdById: admin.id,
    },
  });

  console.log("Restock Bench seed is in place.");
  console.log("Above the point: RB-KRAFT-12, RB-OAK-SLAT, RB-TWINE-8, RB-LABEL-W, RB-GLASS-8, RB-HINGE-B.");
  console.log("At or below: RB-FOREST-INK, RB-NAIL-6D (ordered), RB-TAPE-K, RB-WICK-4, RB-CRATE-S, RB-PAPER-K.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
