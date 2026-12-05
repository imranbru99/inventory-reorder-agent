# Restock Bench

Restock Bench is a local stock desk. Each SKU has a reorder point and a reorder quantity. On-hand is the sum of stock moves, not a number typed onto the code. A `REORDER_SCAN` job lists active codes at or below the point and drafts a purchase suggestion with the code, the quantity, and the supplier. Receiving that suggestion increases on-hand only when a person confirms it. Marking a slip ordered or dismissing it leaves the ledger alone.

There is no storefront and no checkout. Pricing on the public site is for the desk software. Plans are arranged with the mill office.

Accounts use bcrypt password hashes and an httpOnly JWT cookie (`restock_session`). Permissions live in the database. Staff cannot edit roles or delete users. The `reorderEnabled` setting turns the scan on or off. When it is off, the job completes, writes an audit line, and drafts nothing.

Maintainer: Imran Ahmed, me@imrandev.bd, https://github.com/imranbru99

Website: https://imrandev.bd

## Features

- **On-hand ledger.** Opening counts, recounts, damage, returns, and confirmed receipts are stock moves. The bench never stores a second on-hand number that can drift.
- **Reorder point and quantity.** Each code carries the point that pulls it into a scan and the quantity that should be suggested.
- **REORDER_SCAN.** The job lists active codes at or below the point. If a suggested or ordered slip is already open, that code is left alone.
- **reorderEnabled.** The settings flag turns the scan on or off. Off means the job completes, writes an audit line, and drafts nothing.
- **Purchase slip.** A suggestion records the code, the quantity, and the supplier. Status moves through suggested, ordered, received, or dismissed.
- **Confirmed receipt.** The receive form posts a positive stock move only when the confirmation box is ticked. Without that tick, on-hand stays put.
- **Roles.** Admin, staff, and reader start with different permissions. Staff are blocked from role edits and user deletion.
- **CSV.** Desk accounts with export permission can download the register, including on-hand, the point, and any open slip.
- **Office charts.** The mill office charts codes by position and suggestions by status, from the same ledger the desk uses.
- **Journal and notices.** The public journal explains the method. In-app notices tell admin and staff when a scan drafts new slips.

## Setup

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you are starting from the example. `JWT_SECRET` must be at least 32 characters. The SQLite file is `prisma/dev.db`.

Check the receipt rule without the database:

```bash
npm run verify
```

Process the queue from the shell:

```bash
npm run jobs
```

The Jobs screen and the Scan screen do the same work. Queue a scan, then process due jobs. Do not leave a server running when you only needed a build.

## Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@restock.test | Admin12345! |
| Staff | staff@restock.test | Staff12345! |
| Reader | user@restock.test | User12345! |

Seeded codes above the point: `RB-KRAFT-12` (240 / 80), `RB-OAK-SLAT` (64 / 20), `RB-TWINE-8` (110 / 30, including a confirmed receipt of 20), `RB-LABEL-W` (500 / 150), `RB-GLASS-8` (180 / 60), `RB-HINGE-B` (40 / 24).

Seeded codes at or below the point: `RB-FOREST-INK` (4 / 12), `RB-NAIL-6D` (0 / 8, ordered slip, no receipt yet), `RB-TAPE-K` (6 / 15), `RB-WICK-4` (2 / 10), `RB-CRATE-S` (9 / 9), `RB-PAPER-K` (3 / 6).

A pending `REORDER_SCAN` job is queued. Processing it drafts slips for the codes at or below the point that do not already have an open suggestion. The nail slip is already ordered, so that code is skipped until the slip is received or dismissed.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/method`, `/handbook`, `/yards`, `/faq`, `/forbidden`, `/server-error`.

Stock desk: `/bench`, `/bench/low`, `/bench/skus`, `/bench/skus/new`, `/bench/skus/[id]`, `/bench/moves`, `/bench/moves/new`, `/bench/suggestions`, `/bench/suggestions/[id]`, `/bench/receive`, `/bench/suppliers`, `/bench/suppliers/new`, `/bench/suppliers/[id]`, `/bench/scan`, `/bench/notifications`, `/bench/profile`.

Mill office: `/admin`, `/admin/charts`, `/admin/skus`, `/admin/skus/new`, `/admin/skus/[id]`, `/admin/suppliers`, `/admin/suppliers/new`, `/admin/suppliers/[id]`, `/admin/suggestions`, `/admin/suggestions/[id]`, `/admin/moves`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/roles`, `/admin/roles/[id]`, `/admin/audit`, `/admin/jobs`, `/admin/settings`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/notifications`, `/admin/messages`, `/admin/media`, `/admin/testimonials`, `/admin/pricing`.

CSV: `GET /api/skus/export` (accounts with export permission).

Failed renders use `error.tsx`. The standing error page is `/server-error`. There is no `/500` route.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
