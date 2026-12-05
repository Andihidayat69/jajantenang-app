# Scan to Record ("Catat dari foto")

- Status: draft
- Tier: 2
- Product reference: `docs/product/product-definition.md` (Features: Expense Tracker, premium part "Scan bill")
- Decision: `docs/decisions/0009-on-device-scan.md`
- Depends on: `docs/specs/expense-tracker.md`, `docs/specs/money-pockets.md`
- Related: premium entitlement (`docs/decisions/0006-premium-education-in-next.md`, where merged)

## Goal

Record spending without typing: the user picks payment screenshots (e-wallet, m-banking, QRIS) or photographs a paper receipt, the phone reads amount, shop, date and time, and the user only checks and saves. Reading is on the device, works with any app, and never stores the image.

## User Stories

- As a user who paid five coffees with different apps today, I want to pick all five screenshots at once, so that I record them in seconds.
- As a user who just paid, I want to share the screenshot straight from DANA or GoPay to Jajan Tenang.
- As a user with a paper receipt, I want to photograph it and get the total.
- As a user, I want the app to say when it is unsure, instead of guessing wrong silently.
- As a user, I want my account numbers and balance never to be saved.

## Behavior

### Entry Points

No new tab. One "Scan" door, three ways in:

1. **Beranda** quick action (was "Scan struk", label "Scan") → C1.
2. **Add Entry** form: camera icon in the header → C1; back returns to the form.
3. **Android share** ("Bagikan" → Jajan Tenang) with one or more images → straight to C2 (reading), skipping C1. iOS: the share extension is out of scope for now.

### C1 · Catat dari foto

- Title "Males ngetik? Foto aja." and "Kami baca nominal dan tokonya, kamu tinggal cek."
- Quota row (free users): "Gratis: sisa N dari 3 scan bulan ini" with a "Premium" chip.
- Main card "Screenshot bukti bayar" → gallery, multi-select (free: up to 5; premium: up to 10).
- Card "Foto struk" → document scanner (one receipt).
- One line: "Bisa baca dari app mana pun: e-wallet, m-banking, QRIS, atau struk kertas." App names are not listed.
- Privacy note: "Dibaca di HP-mu, tanpa internet. Fotonya tidak disimpan dan tidak dikirim. Nomor rekening, saldo, dan nama penerima tidak dicatat."
- Link "Ketik manual saja" → Add Entry.

### C2 · Membaca

Progress per image ("Membaca 2 dari 5…", each row "Membaca…", the amount, or "Cek nominal"), "Dibaca di HP-mu, tanpa internet." Button "Lihat hasilnya" when done; "Batal" discards everything.

### C3 · Cek hasil

- "N transaksi kebaca", "Centang yang mau dicatat. Kategori kami tebak dari nama toko, ketuk untuk ganti."
- One compact row per transaction: checkbox (checked by default except the cases below), shop, a small category dot with "<kategori> · <app> · <jam>", amount. Rows that need attention are grouped in a card above the others.
- Tapping a row opens its fields inline, all editable: **Nominal**, **Kategori**, **Toko**, **Beli apa?** (optional item), **Tanggal** (no future dates) and **Jam**. Edits change the totals and jajan left at once; rows do not move while being edited.
- **Unsure fields** are yellow with "Cek lagi"; an unreadable amount shows an input "Nominal tidak kebaca. Isi sendiri, ya." and the row stays unchecked until filled.
- **Not an expense:** top-ups ("Top up", "Isi saldo") and transfers between own accounts are unchecked with "Isi saldo, bukan pengeluaran". Incoming money ("Uang masuk", "Diterima", "Transfer masuk") becomes an **income** row (and opens "Bagi pemasukan" after saving). A transfer to a person's name asks "Ini bayar apa?" and stays unchecked until a category is chosen.
- **Possible duplicate:** same amount within 10 minutes of an existing entry, or the same image twice → unchecked with "Mungkin sudah tercatat: ada Rp25.000 jam 15.20 di Catat. Centang kalau ini beda."
- Footer: "Sisa jatah jajan setelah ini RpX". If the checked jajan rows go over the allowance: "Lewat RpX · pakai uang utama", and the button becomes "Catat, ambil RpX dari uang utama": **one confirmation for the whole batch** (money pockets rule), not one sheet per row.
- Categories are the Catat categories, including Makan harian (`meals`, a need).
- Button "Catat N transaksi"; nothing checked: disabled with "Centang minimal satu, ya".

### C4 · Tersimpan

"N jajan tercatat!", "Tanpa ngetik satu-satu. Total RpX.", the saved rows, the jajan left card ("dari jatah", cycle wording as on Home), a gentle Tahan Dulu tip when the same kind repeats ("Hari ini sudah 3 kopi…"), and "Ke Beranda" / "Scan lagi".

### C5 · Jatah scan habis (free users)

"Scan gratis bulan ini sudah habis", "Kamu sudah pakai 3 dari 3. Jatah gratisnya balik lagi tanggal 1 <bulan>.", premium perks (only features that exist), "Lihat Premium", "Ketik manual saja". A trial offer is shown only once the purchase flow is decided.

### Quota

- Free: **3 scans per calendar month, screenshots and receipts together** (one count). One scan = one C1→C3 session, up to 5 images.
- Premium: no monthly limit, up to 10 images per scan.
- A scan counts when C3 opens with at least one readable transaction. Cancelled or fully unreadable scans do not count.

## Reading Pipeline

All steps run on the phone. No image or text leaves it (decision 0002).

### 1. Image Quality

- Screenshots are read as they are.
- Receipts use the platform document scanner mode (edge detection, crop, deskew, contrast) when available; otherwise the camera with a frame guide, flash toggle and capture when the phone is steady.
- Blur check before reading (for example variance of the Laplacian below a threshold): "Fotonya agak buram, coba sekali lagi." Too small images: same message.

### 2. Text Recognition

- The OCR module already used by Scan struk in the app (`expo-text-extractor`: ML Kit on Android, Vision on iOS; check against the SDK docs before upgrading).
- Keep each line with its bounding box, so size and position can be used, not only plain text.

### 3. Parsing (`src/features/scan/parse.ts`, pure functions)

No per-app templates. General rules, tried in order:

- **Amount**
  - Normalize Indonesian formats: `Rp25.000`, `Rp 25.000,00`, `IDR 25,000`, `25.000`, `25rb`. Thousands separator `.` (also `,` when followed by exactly three digits); decimals `,00` dropped.
  - Candidates near (same line or the line below) the keywords: `total`, `total bayar`, `total pembayaran`, `grand total`, `jumlah`, `nominal`, `pembayaran berhasil`, `berhasil dibayar`, `bayar`.
  - Exclude candidates near: `saldo`, `sisa saldo`, `kembalian`, `tunai`, `cash`, `poin`, `cashback`, `diskon` (a discount is not the total), `admin` alone (admin fees are part of the total when the total line exists).
  - Tie-break: the tallest text (largest bounding box height), then the larger amount.
  - Receipts: if item lines sum within 1% of a candidate, raise its confidence.
- **Transaction type** from keywords: payment (`pembayaran`, `bayar`, `berhasil`, `QRIS`), top-up (`top up`, `isi saldo`), incoming (`uang masuk`, `diterima`, `transfer masuk`), transfer out (`transfer`, `kirim uang` plus a person's name).
- **Shop:** text after `bayar ke`, `merchant`, `ke`, `penerima` (businesses only), `NMID` lines for QRIS; receipts: the first non-address lines at the top. A person's name (two or more capitalized words with no business words) is not stored; the row asks "Ini bayar apa?".
- **Date and time:** `6 Des 2026`, `06 Desember 2026`, `06/12/2026`, `06-12-26`, `19.30`, `19:30 WIB`. Missing date: today, marked unsure. Future dates: today, unsure.
- **App name** (shown only, optional): from header words; unknown is fine.
- **Category:** first the user's own memory (below), then a keyword dictionary (`src/features/scan/merchant-keywords.ts`): `kopi`, `coffee`, `kedai`, `warung`, `bakso` → Makan & jajan; `indomaret`, `alfamart` → Belanja (Makan & jajan by default, editable); `grab`, `gojek` ride, `KRL`, `MRT`, `pertamina` → Transportasi; `PLN`, `token`, `PDAM`, `telkomsel`, `indihome`, `pulsa`, `kuota` → Tagihan; `shopee`, `tokopedia`, `lazada` → Belanja online; `netflix`, `spotify`, `bioskop`, `XXI`, `CGV` → Hiburan; else Lainnya.

### 4. Confidence and Filling Gaps

Each field gets high, medium or low. Rows are never saved without the user tapping "Catat".

| Field | High | Medium | Low or not read |
|---|---|---|---|
| Amount | Filled, row checked | Best candidate filled, yellow "Cek lagi", **row unchecked** and listed under "Perlu dicek" | **Never guessed silently.** Empty input "Isi nominal", plus up to 3 tap-to-fill chips "Mungkin: Rp18.000 · Rp20.000" from the other money-looking numbers on the image; row unchecked until filled. Money is the one field the app never fills on its own when unsure |
| Shop | Filled | Filled, yellow | "Pembayaran <app>" (or "Pembayaran QRIS", or "Tanpa nama toko" when the app is unknown); editable |
| Date and time | Filled | Filled, yellow | The image's own date (file or capture time); otherwise now; yellow |
| Category | From merchant memory or keywords | — | The category last used with the same app, else Makan & jajan; the chip is shown so it is easy to change |
| Type | Payment, incoming, top-up | — | Treated as a payment, row unchecked, "Ini bayar apa?" |

Any medium or low field puts the row under "Perlu dicek", unchecked; the user taps it, fixes if needed and ticks it. Automatic filling only fills; saving is always the user's tap.

A screenshot that cannot be read at all (blurred, cut off, not a payment) appears at the top as "1 screenshot tidak terbaca" with "Isi manual" (the normal Add Entry form) and "Lewati". It does not count toward the free quota.

### 5. Privacy Filter

Before anything reaches the screen or the database, drop: account and card numbers (8+ digit runs), phone numbers, reference and transaction IDs, balances, OTP codes, personal recipient names. Saved per entry: amount, shop name (as the note when the user leaves "beli apa" empty), date, category, and `source = scan`. Images are read from memory and released; the app never copies them to its storage.

### 6. Local Memory

When the user changes a shop name or category in C3, remember it: `merchant_memory` (normalized shop key → shown name, category). Next scans apply it first. Kept on the phone, deleted with the app's data.

## Stored Data

- `entries.source`: `manual` (default) or `scan` (new column).
- `merchant_memory`: `key` (text, primary key, lowercase shop name without punctuation), `name` (text), `category` (text), `updatedAt`.
- `scan_uses`: `id`, `usedOn` (`YYYY-MM-DD`), `images` (integer). The monthly count is the number of rows in the month.

## Evaluation

- `src/__tests__/scan-fixtures/`: OCR text output (lines with boxes, as JSON) for at least 40 screenshots across e-wallets, m-banking and QRIS, and 20 receipts. **Made-up data only** (CLAUDE.md hard rules); no real screenshots in the repo.
- Unit tests run the parser on every fixture and check amount, type, shop, date and category.
- Targets: amount correct ≥ 95% on screenshots and ≥ 85% on receipts; type correct ≥ 98% (a top-up must never be recorded as spending); zero private numbers saved.
- Every parser change runs the whole set; a drop below a target fails the test.

## Edge Cases

- Long screenshot with several transactions (history page): read each amount block as a row, at most 10.
- Receipt with several totals (subtotal, tax, total): the `total`/`grand total` line wins.
- Foreign currency: row unchecked, "Bukan rupiah, isi manual ya."
- Same screenshot picked twice in one scan: one row.
- Low memory phone: images are read one by one.

## Out of Scope

- Reading items line by line into separate entries (one entry per receipt).
- iOS share extension; reading PDFs or e-mail receipts.
- Any server or cloud OCR.

## Definition of Done

- [ ] Parser covered by unit tests on the fixture set, meeting the targets above
- [ ] Privacy filter covered by unit tests (account numbers, phone numbers, IDs, balances never pass)
- [ ] App tests: C1 → C3 → save (batch over the allowance, duplicates, income row, top-up row), quota and C5
- [ ] Share intent verified on the Android emulator
- [ ] Schema, migration and data model updated
- [ ] User-facing text is in Indonesian
- [ ] Glossary updated (scan, merchant memory)
