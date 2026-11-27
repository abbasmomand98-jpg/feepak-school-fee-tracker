# FeePak — School Fee Tracker & Challan Planner (UX Concept)

A working website by Muhammad Abbas Khan — a UX concept demo for the FeePak case study. Pure HTML, CSS and JavaScript, no frameworks. Open `index.html` in a browser, or visit the live demo:

- **Live demo:** https://abbasmomand98-jpg.github.io/feepak-school-fee-tracker/
- **Code:** https://github.com/abbasmomand98-jpg/feepak-school-fee-tracker

## What it does

A private-school parent in Pakistan pays Rs 5,000–30,000 a month per child, and the fee challan arrives as a paper slip or a WhatsApp photo. A Rs 1,000 late fee hits after the 10th, annual fee hikes of 10–20% come with no notice, sibling discounts stay hidden, and a family with two or three children cannot see its total monthly burden. Ahmed Raza, 38, Lahore, pays Rs 28,500 a month for two children — Ayesha in Class 6 at Rs 16,000 and Bilal in Class 3 at Rs 12,500 — and Bilal's November challan already cost him Rs 13,500 instead of Rs 12,500, because it was paid late. FeePak has four parts:

1. **Challan Board** — every challan with its status and receipt number. Ayesha's December challan, FEE-2026-4812, Rs 16,000 — paid. Bilal's December challan, FEE-2026-2077, Rs 12,500 — due 10 Dec 2026. Bilal's November challan, FEE-2026-9930, paid late: Rs 12,500 plus the Rs 1,000 late fee, Rs 13,500 in total. Pay a due challan and a receipt number is minted on the spot — FEE-2026-XXXX — and saved on the device, newest first, up to five.
2. **School Compare** — Class 6 monthly fees across six sample schools. Beaconhouse Rs 18,500, Lahore Grammar School Rs 17,200, The City School Rs 16,000 (Ayesha's current school), Roots International Rs 15,500, Allied School Rs 9,500 — the cheapest verified private school, Rs 6,500 a month less than Ayesha's school, Rs 78,000 a year. A government school is Rs 0, free — but it is public, not private, and the compare never mixes the two. Search by school or city, filter by city, and sort by fee or city.
3. **Family Planner** — the multi-child total, the sibling discount and the hike projection. Ayesha Rs 16,000 plus Bilal Rs 12,500 is Rs 28,500 a month, Rs 342,000 a year. The 10% sibling discount on the younger child saves Rs 1,250 a month, Rs 15,000 a year — so the family pays Rs 27,250. The 12% hike from January 2027 adds Rs 3,420 a month, Rs 41,040 a year, taking the total to Rs 31,920 — Rs 30,520 after the discount. Add a child of your own, or change the discount and hike percentages, and see your own total.
4. **Reminders + Spotter** — a late-fee calculator, a document checklist and a fee-hike spotter quiz. Pay Bilal's Rs 12,500 challan by 10 Dec and it stays Rs 12,500; pay on 11 Dec and it is Rs 13,500 — the flat Rs 1,000 late fee means one day late costs the same as a month late. The checklist holds the four December reminders — 1 of 4 done in the sample story. The spotter quiz teaches the three red flags — a 12% hike with no written notice, a sibling discount the school never mentions, a late fee on a challan the school sent late — against the safe habit of getting the fee structure in writing before the term starts.

## How it works

Open `index.html`. The challan board is prefilled with the three sample challans and the family total of Rs 28,500 a month. The school compare is prefilled with all six sample schools, cheapest verified private first. The family planner is prefilled with Ayesha and Bilal, the 10% sibling discount on and a 12% hike from January 2027 — the family pays Rs 27,250 a month now and Rs 30,520 after the hike. The reminders tab checks a payment date against the 10 Dec 2026 due date, shows the 1-of-4 checklist, and runs the 4-statement spotter quiz.

The fix is in the app: show every challan before the 10th, not after the late fee; rank schools by the cheapest *verified private* fee, never just the cheapest price — free means a government school, not a private one; do the sibling-discount maths for the parent, because schools rarely mention it; and project the January hike in December, while there is still time to plan for it. And keep every challan receipt — the receipt is the proof.

The code is split the way a small real app would be: `data.js` holds the sample data, `logic.js` holds the pure rules (no DOM, unit-tested in Node), and `app.js` only wires the page. The challans, receipts, children, planner settings, reminders and spotter answers are saved in `localStorage`, so they survive a reload; "Reset demo data" restores the sample figures. Run the tests with `node test.js` (unit smoke test) and `node dom-smoke.js` (DOM smoke test in a fake DOM).

## What you can learn from this project

- **Separating data, logic and rendering.** `data.js` is just facts; `logic.js` is pure functions you can test without a browser; `app.js` only touches the page. Change a school fee in one place and every tab agrees.
- **A flat fee is a different shape from a percentage.** The late fee is a flat Rs 1,000, not 1% a day — so the calculator compares dates and adds the whole fee the moment the due date passes. One day late costs the same as a month late, and the demo says so plainly.
- **The cheapest option is the cheapest *verified private* option.** The government school at Rs 0 is the cheapest of all — so the "cheapest" function filters by private and verified first, then by price, and the sort puts public schools last. A comparison that mixes free public schools with private fees is a trap, not a feature.
- **Discounts apply to a person, not a total.** The 10% sibling discount is taken on the younger child's fee — Rs 1,250 on Bilal's Rs 12,500 — not on the family total. After the 12% hike, Bilal's fee is Rs 14,000 and the discount is Rs 1,400, so the family pays Rs 30,520, not Rs 31,920 minus Rs 1,250. Getting the base right matters more than getting the percentage right.
- **A projection, not just a total.** The planner does not only add up this month — it applies the January hike to the same children and shows the new total with and without the discount. A total that only looks backwards is a receipt; a projection is a plan.
- **Minting a receipt number.** Paying a challan generates a FEE-2026-XXXX receipt number that is checked against every number already used, so no two receipts can collide — a tiny version of how real receipt systems avoid duplicates.
- **A quiz that explains, not just scores.** Every spotter answer shows its reason right under the question, so a wrong answer teaches instead of just failing. The score is the summary; the reasons are the lesson.
- **A checklist as a set of keys.** Ticking an item flips one key in a small object — `pay-bilal: true` — and the progress (1 of 4, 25%) is computed from that object, so the page, the progress line and the saved state can never disagree.
- **localStorage as a tiny database.** The challans, receipts, children, planner settings, reminders and spotter answers persist across reloads with a few lines of `JSON.parse` / `JSON.stringify` — no server, no account, no backend.
- **A fake DOM for testing.** `dom-smoke.js` runs the real `app.js` in Node against a stub `document`, so the page logic is tested without opening a browser.
- **Sample data, labelled everywhere.** Every fee, challan, school and receipt number is invented and says so on the page. A demo that looks real must never pretend to be real.

## Sample-data honesty note

All fees, challans, schools and receipt numbers in this demo are invented for a UX concept. These are NOT real schools, real fees or real receipts — confirm with your school before paying. No phone numbers appear anywhere. This is an unofficial UX concept by Muhammad Abbas Khan, not a school, not a fee collector and not affiliated with any school named here.

## Fork it and make it yours

This pattern fits any "track what you owe, compare the price, plan for the rise" problem — utility bills with late surcharges, rent with annual increases, or any subscription where the discount is hidden and the hike is not. Fork the repo, swap the school list in `data.js`, and adapt the planner to your own local problem. If you build something with it, I would love to see it — abbasmomand98@gmail.com.
