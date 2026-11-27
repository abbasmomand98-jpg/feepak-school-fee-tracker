// FeePak — School Fee Tracker & Challan Planner (UX Concept).
// IMPORTANT: every fee, challan, school, receipt number and checklist
// item below is SAMPLE data invented for this UX concept demo.
// These are NOT real schools, real fees or real receipts. Confirm with
// your school before paying. No phone numbers appear anywhere.

// PERSONA: Ahmed Raza, 38, Lahore — father of two: Ayesha (Class 6)
// and Bilal (Class 3), both at The City School.
// Illustrative proto-persona — a design hypothesis, not an interviewed
// participant.
var PERSONA = { name: "Ahmed Raza", age: 38, city: "Lahore",
  children: "Ayesha (Class 6) and Bilal (Class 3)",
  school: "The City School", familyTotal: 28500 };

// CHILDREN — monthly fees (sample). Ayesha Rs 16,000; Bilal Rs 12,500.
// Family total Rs 28,500/month = Rs 342,000/year.
var CHILDREN = [
  { id: "ayesha", name: "Ayesha", className: "Class 6",
    school: "The City School", fee: 16000, eldest: true,
    note: "Eldest \u00b7 no discount" },
  { id: "bilal", name: "Bilal", className: "Class 3",
    school: "The City School", fee: 12500, eldest: false,
    note: "Younger \u00b7 10% sibling discount" }
];

// CHALLANS — December challans are due 10 Dec 2026; a flat Rs 1,000
// late fee is charged after the due date.
//   FEE-2026-4812 — Ayesha, December, Rs 16,000, PAID.
//   FEE-2026-2077 — Bilal, December, Rs 12,500, DUE 10 Dec.
//   FEE-2026-9930 — Bilal, November, Rs 12,500, PAID LATE with a
//   Rs 1,000 late fee (Rs 13,500 paid).
var CHALLANS = [
  { code: "FEE-2026-4812", childId: "ayesha", child: "Ayesha",
    className: "Class 6", month: "December 2026", amount: 16000,
    status: "PAID", due: "2026-12-10", paidOn: "2026-12-03",
    lateFee: 0, paid: 16000 },
  { code: "FEE-2026-2077", childId: "bilal", child: "Bilal",
    className: "Class 3", month: "December 2026", amount: 12500,
    status: "DUE", due: "2026-12-10", paidOn: null,
    lateFee: 0, paid: 0 },
  { code: "FEE-2026-9930", childId: "bilal", child: "Bilal",
    className: "Class 3", month: "November 2026", amount: 12500,
    status: "PAID_LATE", due: "2026-11-10", paidOn: "2026-11-14",
    lateFee: 1000, paid: 13500 }
];
var DUE_DATE = "2026-12-10";
var DUE_LABEL = "10 Dec 2026";
var LATE_FEE = 1000;

// SIBLING DISCOUNT — 10% on the younger child's fee.
//   10% of Bilal's Rs 12,500 = Rs 1,250/month saved = Rs 15,000/year.
//   Family pays Rs 27,250/month with the discount.
var SIBLING_DISCOUNT_PCT = 10;

// ANNUAL HIKE — 12% from January 2027, with no notice.
//   12% of Rs 28,500 = +Rs 3,420/month = +Rs 41,040/year.
//   New total Rs 31,920/month before the discount,
//   Rs 30,520/month after it.
var HIKE_PCT = 12;
var HIKE_FROM = "January 2027";

// SCHOOLS — Class 6 monthly fee (sample), Lahore unless noted.
//   Beaconhouse Rs 18,500; Lahore Grammar School Rs 17,200;
//   The City School Rs 16,000 (Ayesha's current school);
//   Roots International Rs 15,500 (Islamabad);
//   Allied School Rs 9,500 — cheapest verified private school.
//   Government school Rs 0 — free, public, not private.
//   Allied is Rs 6,500/month less than The City School
//   = Rs 78,000/year.
var SCHOOLS = [
  { id: "BEACONHOUSE", name: "Beaconhouse", city: "Lahore",
    fee: 18500, type: "PRIVATE", status: "VERIFIED",
    note: "Verified \u00b7 highest fee in this sample list." },
  { id: "LGS", name: "Lahore Grammar School", city: "Lahore",
    fee: 17200, type: "PRIVATE", status: "VERIFIED",
    note: "Verified." },
  { id: "CITY", name: "The City School", city: "Lahore",
    fee: 16000, type: "PRIVATE", status: "VERIFIED",
    note: "Verified \u00b7 Ayesha's current school." },
  { id: "ROOTS", name: "Roots International", city: "Islamabad",
    fee: 15500, type: "PRIVATE", status: "VERIFIED",
    note: "Verified." },
  { id: "ALLIED", name: "Allied School", city: "Lahore",
    fee: 9500, type: "PRIVATE", status: "VERIFIED",
    note: "Verified \u00b7 CHEAPEST VERIFIED PRIVATE." },
  { id: "GOVT", name: "Government school", city: "Lahore",
    fee: 0, type: "PUBLIC", status: "VERIFIED",
    note: "Public \u00b7 free \u2014 not a private school." }
];

// SPOTTER — four statements in the quiz: three red flags and one safe
// habit. The demo asks the user to call each one a red flag or a safe
// habit. The full list of three red flags is RED_FLAGS below.
var SPOTTER_FLAGS = [
  { id: "hike-notice", text: "The school raises fees by 12% and tells you in a WhatsApp message after the term has started.",
    answer: "flag", why: "A hike with no written notice before the term is a red flag. Ask for the full fee structure in writing before the term starts." },
  { id: "hidden-discount", text: "The school has a 10% sibling discount but never mentions it when you pay.",
    answer: "flag", why: "The discount exists \u2014 Rs 1,250 a month for Ahmed's family \u2014 but schools rarely mention it. Ask for it in writing." },
  { id: "late-challan-fee", text: "You are charged a Rs 1,000 late fee on a challan the school sent you late.",
    answer: "flag", why: "A late fee on a challan the school itself delivered late is unfair. Ask for the challan's issue date in writing and challenge it." },
  { id: "written-structure", text: "The school gives you the full fee structure in writing before the term starts.",
    answer: "safe", why: "A written fee structure \u2014 monthly fee, sibling discount, late fee and hike policy \u2014 is exactly what a good school gives. Keep it with your receipts." }
];

// RED FLAGS — the three red flags every fee-paying parent should know.
var RED_FLAGS = [
  "A 12% fee hike with no written notice",
  "A sibling discount the school never mentions",
  "A late fee charged on a challan the school sent late"
];

// SAFE HABIT — the one habit that keeps a parent safe.
var SAFE_HABIT = "Ask for the full fee structure in writing before the term starts, and keep every challan receipt.";

// REMINDERS — the document checklist for December 2026. One of four
// is done in the sample story (Ayesha's receipt is kept); the rest are
// still to do.
var REMINDERS = [
  { id: "pay-bilal", label: "Pay Bilal's December challan", done: false,
    note: "Due 10 Dec 2026 \u00b7 Rs 12,500 \u00b7 FEE-2026-2077." },
  { id: "keep-ayesha-receipt", label: "Keep Ayesha's December receipt", done: true,
    note: "Paid \u00b7 FEE-2026-4812 \u00b7 Rs 16,000." },
  { id: "ask-discount", label: "Ask for the sibling discount", done: false,
    note: "10% on Bilal = Rs 1,250 a month saved." },
  { id: "ask-fee-structure", label: "Ask for the January fee structure", done: false,
    note: "12% hike from January 2027." }
];

// PLANNER DEFAULTS — the family planner starts with Ahmed's family:
// Ayesha Rs 16,000 + Bilal Rs 12,500 = Rs 28,500/month,
// 10% sibling discount, 12% hike from January 2027.
var PLANNER_DEFAULT = { discountPct: 10, hikePct: 12, discountOn: true };

if (typeof module !== "undefined") {
  module.exports = { PERSONA: PERSONA, CHILDREN: CHILDREN,
    CHALLANS: CHALLANS, DUE_DATE: DUE_DATE, DUE_LABEL: DUE_LABEL,
    LATE_FEE: LATE_FEE, SIBLING_DISCOUNT_PCT: SIBLING_DISCOUNT_PCT,
    HIKE_PCT: HIKE_PCT, HIKE_FROM: HIKE_FROM, SCHOOLS: SCHOOLS,
    SPOTTER_FLAGS: SPOTTER_FLAGS, RED_FLAGS: RED_FLAGS,
    SAFE_HABIT: SAFE_HABIT, REMINDERS: REMINDERS,
    PLANNER_DEFAULT: PLANNER_DEFAULT };
}
