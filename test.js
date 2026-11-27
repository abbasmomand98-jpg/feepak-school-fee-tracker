// FeePak smoke tests — run with: node test.js
// Every canonical figure used in the mockups, slides and copy is asserted here.
var assert = require("assert");
var fs = require("fs");
var data = require("./data.js");
var L = require("./logic.js");

var n = 0;

function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }
function deep(a, b, msg) { assert.deepStrictEqual(a, b, msg); n++; }

// 1. Data shape: 2 children, 3 challans, 6 schools, 4 spotter
//    statements, 3 red flags, 4 reminders.
eq(data.CHILDREN.length, 2, "there are 2 children");
eq(data.CHALLANS.length, 3, "there are 3 challans");
eq(data.SCHOOLS.length, 6, "there are 6 sample schools");
eq(data.SPOTTER_FLAGS.length, 4, "there are 4 spotter statements");
eq(data.RED_FLAGS.length, 3, "there are 3 red flags");
eq(data.REMINDERS.length, 4, "there are 4 reminders");
eq(data.PERSONA.name, "Ahmed Raza", "the persona is Ahmed Raza");
eq(data.PERSONA.age, 38, "Ahmed is 38");
eq(data.PERSONA.city, "Lahore", "Ahmed is from Lahore");
eq(data.PERSONA.familyTotal, 28500, "the family total is Rs 28,500");
eq(data.CHILDREN[0].name, "Ayesha", "the first child is Ayesha");
eq(data.CHILDREN[0].fee, 16000, "Ayesha's fee is Rs 16,000");
eq(data.CHILDREN[1].name, "Bilal", "the second child is Bilal");
eq(data.CHILDREN[1].fee, 12500, "Bilal's fee is Rs 12,500");
eq(data.DUE_DATE, "2026-12-10", "the challans are due 10 Dec 2026");
eq(data.LATE_FEE, 1000, "the late fee is Rs 1,000 flat");
eq(data.SIBLING_DISCOUNT_PCT, 10, "the sibling discount is 10%");
eq(data.HIKE_PCT, 12, "the annual hike is 12%");
eq(data.HIKE_FROM, "January 2027", "the hike starts January 2027");
eq(data.CHALLANS[0].code, "FEE-2026-4812", "Ayesha's challan is FEE-2026-4812");
eq(data.CHALLANS[0].status, "PAID", "Ayesha's December challan is paid");
eq(data.CHALLANS[1].code, "FEE-2026-2077", "Bilal's challan is FEE-2026-2077");
eq(data.CHALLANS[1].status, "DUE", "Bilal's December challan is due");
eq(data.CHALLANS[2].code, "FEE-2026-9930", "Bilal's November challan is FEE-2026-9930");
eq(data.CHALLANS[2].status, "PAID_LATE", "Bilal's November challan was paid late");
eq(data.CHALLANS[2].paid, 13500, "the late November challan cost Rs 13,500");
eq(data.SCHOOLS[4].id, "ALLIED", "Allied School is the fifth school");
eq(data.SCHOOLS[4].fee, 9500, "Allied charges Rs 9,500 a month");
eq(data.SCHOOLS[5].fee, 0, "the government school is Rs 0");

// 2. PKR formatting (Western thousands grouping).
eq(L.formatPKR(28500), "28,500", "Rs 28,500 formats as 28,500");
eq(L.formatPKR(16000), "16,000", "Rs 16,000 formats as 16,000");
eq(L.formatPKR(12500), "12,500", "Rs 12,500 formats as 12,500");
eq(L.formatPKR(342000), "342,000", "Rs 342,000 formats as 342,000");
eq(L.formatPKR(41040), "41,040", "Rs 41,040 formats as 41,040");
eq(L.formatPKR(78000), "78,000", "Rs 78,000 formats as 78,000");
eq(L.formatPKR(13500), "13,500", "Rs 13,500 formats as 13,500");
eq(L.formatPKR(1000), "1,000", "Rs 1,000 formats as 1,000");
eq(L.formatPKR(0), "0", "zero formats as 0");

// 3. Family total and sibling discount — the canonical figures.
eq(L.familyTotal(data.CHILDREN), 28500, "the family total is Rs 28,500 a month");
eq(L.yearly(28500), 342000, "Rs 28,500 a month is Rs 342,000 a year");
eq(L.youngerChild(data.CHILDREN).name, "Bilal", "the younger child is Bilal");
eq(L.siblingDiscount(data.CHILDREN, 10), 1250, "10% of Bilal's Rs 12,500 is Rs 1,250");
eq(L.yearly(1250), 15000, "Rs 1,250 a month saved is Rs 15,000 a year");
eq(L.totalAfterDiscount(28500, 1250), 27250, "with the discount the family pays Rs 27,250");
eq(L.siblingDiscount([data.CHILDREN[0]], 10), 0, "one child gets no sibling discount");
eq(L.siblingDiscount(data.CHILDREN, 0), 0, "a 0% discount saves nothing");
eq(L.familyTotal([]), 0, "no children costs nothing");

// 4. Annual hike — 12% from January 2027.
var hike = L.hikeProjection(28500, 12);
eq(hike.increase, 3420, "12% of Rs 28,500 is +Rs 3,420 a month");
eq(hike.newTotal, 31920, "the hiked total is Rs 31,920 a month");
eq(hike.yearlyIncrease, 41040, "+Rs 3,420 a month is +Rs 41,040 a year");
eq(L.hikedDiscount(data.CHILDREN, 10, 12), 1400, "10% of Bilal's hiked Rs 14,000 is Rs 1,400");
var plan = L.plannerSummary(data.CHILDREN, 10, 12, true);
eq(plan.total, 28500, "planner total is Rs 28,500");
eq(plan.discount, 1250, "planner discount is Rs 1,250");
eq(plan.payNow, 27250, "planner pay-now is Rs 27,250");
eq(plan.yearlyTotal, 342000, "planner yearly total is Rs 342,000");
eq(plan.yearlySaved, 15000, "planner yearly saving is Rs 15,000");
eq(plan.hikeIncrease, 3420, "planner hike is +Rs 3,420 a month");
eq(plan.newTotal, 31920, "planner new total is Rs 31,920");
eq(plan.newDiscount, 1400, "planner new discount is Rs 1,400");
eq(plan.payAfterHike, 30520, "planner pay after the hike is Rs 30,520");
var planNoDisc = L.plannerSummary(data.CHILDREN, 10, 12, false);
eq(planNoDisc.discount, 0, "discount off saves nothing");
eq(planNoDisc.payNow, 28500, "discount off means paying the full Rs 28,500");
eq(planNoDisc.payAfterHike, 31920, "discount off after the hike is Rs 31,920");

// 5. Add and remove a child.
var three = L.addChild(data.CHILDREN, { name: "Hassan", className: "Class 1", school: "The City School", fee: 10000 });
eq(three.length, 3, "adding Hassan makes 3 children");
eq(L.familyTotal(three), 38500, "three children total Rs 38,500 a month");
eq(L.siblingDiscount(three, 10), 1000, "10% of Hassan's Rs 10,000 is Rs 1,000");
eq(L.youngerChild(three).name, "Hassan", "Hassan is now the younger child");
eq(L.addChild(data.CHILDREN, { name: "", fee: 10000 }).length, 2, "a child with no name is not added");
eq(L.addChild(data.CHILDREN, { name: "NoFee", fee: 0 }).length, 2, "a child with no fee is not added");
eq(L.removeChild(three, "bilal").length, 2, "removing Bilal leaves 2 children");
eq(L.familyTotal(L.removeChild(three, "bilal")), 26000, "Ayesha + Hassan is Rs 26,000");

// 6. Late fee — flat Rs 1,000 after 10 Dec 2026.
eq(L.daysBetween("2026-12-10", "2026-12-10"), 0, "10 Dec to 10 Dec is 0 days");
eq(L.daysBetween("2026-12-10", "2026-12-11"), 1, "10 Dec to 11 Dec is 1 day");
eq(L.daysBetween("2026-12-10", "2026-12-09"), -1, "10 Dec to 9 Dec is -1 day");
eq(L.daysBetween("2026-11-10", "2026-11-14"), 4, "Bilal's November challan was paid 4 days late");
var onTime = L.lateFee("2026-12-10", "2026-12-10", 12500, 1000);
eq(onTime.daysLate, 0, "paying on the due date is 0 days late");
eq(onTime.lateFee, 0, "paying on time has no late fee");
eq(onTime.total, 12500, "paying on time costs Rs 12,500");
ok(onTime.onTime, "paying on the due date is on time");
var oneLate = L.lateFee("2026-12-11", "2026-12-10", 12500, 1000);
eq(oneLate.daysLate, 1, "paying on 11 Dec is 1 day late");
eq(oneLate.lateFee, 1000, "one day late costs the Rs 1,000 late fee");
eq(oneLate.total, 13500, "one day late costs Rs 13,500 in total");
ok(!oneLate.onTime, "paying on 11 Dec is not on time");
var monthLate = L.lateFee("2027-01-10", "2026-12-10", 12500, 1000);
eq(monthLate.lateFee, 1000, "a month late still costs only the flat Rs 1,000");
eq(monthLate.total, 13500, "a month late still costs Rs 13,500 in total");
var early = L.lateFee("2026-12-03", "2026-12-10", 16000, 1000);
eq(early.daysLate, -7, "Ayesha paid 7 days early");
eq(early.lateFee, 0, "paying early has no late fee");
eq(L.lateFee("", "2026-12-10", 12500, 1000).daysLate, null, "no payment date gives no day count");

// 7. Challans — find, due, paid, pay flow.
eq(L.findChallan(data.CHALLANS, "FEE-2026-2077").child, "Bilal", "FEE-2026-2077 is Bilal's challan");
eq(L.findChallan(data.CHALLANS, "fee-2026-4812").status, "PAID", "lookup is case-insensitive");
eq(L.findChallan(data.CHALLANS, "FEE-2026-0000"), null, "an unknown challan finds nothing");
eq(L.dueChallans(data.CHALLANS).length, 1, "1 challan is due");
eq(L.dueChallans(data.CHALLANS)[0].code, "FEE-2026-2077", "the due challan is FEE-2026-2077");
eq(L.dueAmount(data.CHALLANS), 12500, "Rs 12,500 is still due");
eq(L.paidAmount(data.CHALLANS), 29500, "Rs 29,500 has been paid (16,000 + 13,500)");
var receipt = L.mintReceiptNumber(["FEE-2026-4812", "FEE-2026-2077", "FEE-2026-9930"], function () { return 0.5; });
eq(receipt, "FEE-2026-5500", "a fixed random source mints FEE-2026-5500");
ok(/^FEE-2026-\d{4}$/.test(L.mintReceiptNumber([], function () { return 0.1234; })), "a minted receipt has the FEE-2026-XXXX shape");
var paid = L.payChallan(data.CHALLANS, "FEE-2026-2077", "FEE-2026-5500", "2026-11-27");
eq(L.findChallan(paid, "FEE-2026-2077").status, "PAID", "paying marks the challan PAID");
eq(L.findChallan(paid, "FEE-2026-2077").receipt, "FEE-2026-5500", "the receipt number is recorded");
eq(L.findChallan(paid, "FEE-2026-2077").paid, 12500, "the paid amount is Rs 12,500");
eq(L.dueChallans(paid).length, 0, "nothing is due after paying");
eq(L.payChallan(data.CHALLANS, "FEE-2026-0000", "FEE-2026-5500", "2026-11-27"), data.CHALLANS, "paying an unknown challan changes nothing");
var saved = L.saveReceipt([], { code: "FEE-2026-5500" });
eq(saved.length, 1, "one saved receipt");
for (var i = 0; i < 6; i++) saved = L.saveReceipt(saved, { code: "FEE-2026-000" + i });
eq(saved.length, 5, "at most 5 receipts are kept");
eq(saved[0].code, "FEE-2026-0005", "the newest receipt is first");

// 8. Cheapest verified private school — Allied, never the government school.
var best = L.cheapestVerifiedPrivate(data.SCHOOLS);
eq(best.id, "ALLIED", "the cheapest verified private school is Allied School");
eq(best.fee, 9500, "Allied charges Rs 9,500 a month");
eq(best.city, "Lahore", "Allied is in Lahore");
eq(L.privateSchools(data.SCHOOLS).length, 5, "5 schools are private");
eq(L.verifiedSchools(data.SCHOOLS).length, 6, "all 6 schools are verified");
eq(L.findSchool(data.SCHOOLS, "city").fee, 16000, "The City School charges Rs 16,000");
eq(L.findSchool(data.SCHOOLS, "GOVT").fee, 0, "the government school is Rs 0");
eq(L.findSchool(data.SCHOOLS, "NOPE"), null, "an unknown school finds nothing");

// 9. School search, city filter and counts.
eq(L.filterSchools(data.SCHOOLS, "lahore").length, 5, "5 schools are in Lahore");
eq(L.filterSchools(data.SCHOOLS, "islamabad").length, 1, "1 school is in Islamabad");
eq(L.filterSchools(data.SCHOOLS, "allied").length, 1, "searching Allied finds 1 school");
eq(L.filterSchools(data.SCHOOLS, "").length, 6, "an empty search returns all 6 schools");
eq(L.filterSchools(data.SCHOOLS, "zzz").length, 0, "a nonsense search finds nothing");
eq(L.filterByCity(data.SCHOOLS, "Lahore").length, 5, "the Lahore filter finds 5 schools");
eq(L.filterByCity(data.SCHOOLS, "Islamabad").length, 1, "the Islamabad filter finds 1 school");
eq(L.filterByCity(data.SCHOOLS, "all").length, 6, "the all-cities filter returns all 6 schools");
var counts = L.countByType(data.SCHOOLS);
eq(counts.total, 6, "6 schools in total");
eq(counts.PRIVATE, 5, "5 schools are private");
eq(counts.PUBLIC, 1, "1 school is public");

// 10. School sorting and the switching saving.
var byCheap = L.sortSchools(data.SCHOOLS, "cheapest");
eq(byCheap[0].id, "ALLIED", "cheapest first is Allied at Rs 9,500");
eq(byCheap[1].id, "ROOTS", "second cheapest is Roots at Rs 15,500");
eq(byCheap[byCheap.length - 1].id, "GOVT", "the government school sorts last, even at Rs 0");
var byExp = L.sortSchools(data.SCHOOLS, "expensive");
eq(byExp[0].id, "BEACONHOUSE", "most expensive first is Beaconhouse at Rs 18,500");
eq(byExp[byExp.length - 1].id, "GOVT", "cheapest last is the government school at Rs 0");
var byCity = L.sortSchools(data.SCHOOLS, "city");
eq(byCity[0].city, "Islamabad", "Islamabad sorts first by city");
var saving = L.switchingSaving(16000, 9500);
eq(saving.perMonth, 6500, "switching saves Rs 6,500 a month");
eq(saving.perYear, 78000, "switching saves Rs 78,000 a year");
eq(L.switchingSaving(18500, 9500).perMonth, 9000, "Beaconhouse to Allied is Rs 9,000 a month apart");

// 11. Spotter scoring — 3 flags, 1 safe habit.
var allRight = { "hike-notice": "flag", "hidden-discount": "flag",
  "late-challan-fee": "flag", "written-structure": "safe" };
var s1 = L.spotterScore(data.SPOTTER_FLAGS, allRight);
eq(s1.correct, 4, "all four answers right scores 4");
eq(s1.text, "4 of 4 right", "the score text is '4 of 4 right'");
ok(s1.allRight, "all right is true when all four are right");
var s2 = L.spotterScore(data.SPOTTER_FLAGS, { "hike-notice": "flag", "written-structure": "flag" });
eq(s2.correct, 1, "one right answer scores 1");
eq(s2.answered, 2, "two answers were given");
ok(!s2.allRight, "all right is false with answers missing");
var s3 = L.spotterScore(data.SPOTTER_FLAGS, {});
eq(s3.correct, 0, "no answers scores 0");
eq(s3.answered, 0, "no answers were given");
var flags = data.SPOTTER_FLAGS.filter(function (f) { return f.answer === "flag"; });
eq(flags.length, 3, "3 spotter statements are red flags");
var safe = data.SPOTTER_FLAGS.filter(function (f) { return f.answer === "safe"; });
eq(safe.length, 1, "1 spotter statement is a safe habit");

// 12. Reminders checklist progress — Ahmed's 1 of 4.
var defaults = {};
data.REMINDERS.forEach(function (it) { if (it.done) defaults[it.id] = true; });
var prog = L.checklistProgress(data.REMINDERS, defaults);
eq(prog.done, 1, "1 of 4 reminders is done");
eq(prog.total, 4, "the checklist has 4 items");
eq(prog.pct, 25, "1 of 4 is 25%");
eq(prog.text, "1 of 4 done", "the progress text is '1 of 4 done'");
ok(!prog.allDone, "the checklist is not all done");
eq(L.pendingItems(data.REMINDERS, defaults).length, 3, "3 items are still pending");
eq(L.pendingItems(data.REMINDERS, defaults)[0].id, "pay-bilal", "the first pending item is paying Bilal's challan");
var allDone = {};
data.REMINDERS.forEach(function (it) { allDone[it.id] = true; });
ok(L.checklistProgress(data.REMINDERS, allDone).allDone, "all 4 ticked is all done");
eq(L.checklistProgress(data.REMINDERS, {}).done, 0, "nothing ticked is 0 done");
var toggled = L.toggleChecklist(defaults, "pay-bilal");
ok(toggled["pay-bilal"], "toggling the payment ticks it");
eq(L.checklistProgress(data.REMINDERS, toggled).done, 2, "toggling payment makes 2 of 4");
toggled = L.toggleChecklist(toggled, "pay-bilal");
ok(!toggled["pay-bilal"], "toggling again unticks it");
eq(L.checklistKey("pay-bilal"), "pay-bilal", "the checklist key is the item id");

// 13. The three red flags and the safe habit, word for word.
eq(data.RED_FLAGS[0], "A 12% fee hike with no written notice", "red flag 1 is the hike with no notice");
ok(data.RED_FLAGS[1].indexOf("sibling discount") !== -1, "red flag 2 is the hidden sibling discount");
ok(data.RED_FLAGS[2].indexOf("late fee") !== -1, "red flag 3 is the late fee on a late challan");
ok(data.SAFE_HABIT.indexOf("in writing") !== -1, "the safe habit is getting it in writing");
ok(data.SAFE_HABIT.indexOf("keep every challan receipt") !== -1, "the safe habit is keeping every receipt");

// 14. The demo's source files all exist.
["index.html", "style.css", "data.js", "logic.js", "app.js"].forEach(function (f) {
  ok(fs.existsSync(f), f + " exists");
});

console.log("\n" + n + " unit assertions passed.");
