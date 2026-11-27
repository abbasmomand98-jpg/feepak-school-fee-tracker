// FeePak DOM smoke test — run with: node dom-smoke.js
// Executes data.js + logic.js + app.js in a tiny fake DOM (vm sandbox)
// and asserts the page renders the canonical figures.
var fs = require("fs");
var vm = require("vm");
var assert = require("assert");

function FakeEl(tag) {
  this.tagName = (tag || "div").toUpperCase();
  this.children = [];
  this._html = "";
  this.textContent = "";
  this.value = "";
  this.checked = false;
  this.disabled = false;
  this.className = "";
  this.style = {};
  this.listeners = {};
  this.attributes = {};
  this.type = "";
}
FakeEl.prototype.addEventListener = function (ev, fn) {
  (this.listeners[ev] = this.listeners[ev] || []).push(fn);
};
FakeEl.prototype.appendChild = function (child) { this.children.push(child); return child; };
FakeEl.prototype.setAttribute = function (k, v) { this.attributes[k] = v; };
FakeEl.prototype.getAttribute = function (k) { return this.attributes[k]; };
Object.defineProperty(FakeEl.prototype, "innerHTML", {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this.children = []; }
});

var byId = {};
function el(id) {
  if (!byId[id]) byId[id] = new FakeEl("div");
  return byId[id];
}
var documentStub = {
  getElementById: el,
  createElement: function (tag) { return new FakeEl(tag); }
};
var store = {};
var localStorageStub = {
  getItem: function (k) { return store[k] || null; },
  setItem: function (k, v) { store[k] = String(v); }
};
function fire(id, ev, arg) {
  (byId[id].listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}
function fireEl(node, ev, arg) {
  (node.listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}

var sandbox = { document: documentStub, localStorage: localStorageStub, console: console,
  Date: Date, setInterval: function () { return 0; }, clearInterval: function () {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
// Pre-seed the fake DOM with the defaults index.html declares in markup
// (the fake DOM does not parse value/selected/checked attributes).
el("school-search").value = "";
el("school-city").value = "all";
el("school-sort").value = "cheapest";
el("planner-discount-check").checked = true;
el("planner-hike-input").value = "12";
el("planner-discount-input").value = "10";
el("late-challan-select").value = "FEE-2026-2077";
el("late-date-input").value = "2026-12-11";
el("add-name").value = "";
el("add-class").value = "";
el("add-fee").value = "";
["data.js", "logic.js", "app.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
});

var n = 0;
function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Board tab is active on load; 3 challans, family total Rs 28,500.
eq(el("section-board").style.display, "block", "board section shows on load");
ok(el("board-total").innerHTML.indexOf("Rs 28,500") !== -1, "the board total is Rs 28,500 a month");
ok(el("board-total").innerHTML.indexOf("Rs 12,500") !== -1, "Rs 12,500 is still due");
eq(el("challan-list").children.length, 3, "challan list renders 3 challans");
ok(el("challan-list").children[0].innerHTML.indexOf("FEE-2026-4812") !== -1, "first challan is FEE-2026-4812");
ok(el("challan-list").children[0].innerHTML.indexOf("PAID") !== -1, "Ayesha's challan is paid");
ok(el("challan-list").children[1].innerHTML.indexOf("FEE-2026-2077") !== -1, "second challan is FEE-2026-2077");
ok(el("challan-list").children[1].innerHTML.indexOf("DUE") !== -1, "Bilal's December challan is due");
ok(el("challan-list").children[2].innerHTML.indexOf("FEE-2026-9930") !== -1, "third challan is FEE-2026-9930");
ok(el("challan-list").children[2].innerHTML.indexOf("Rs 13,500") !== -1, "the late November challan cost Rs 13,500");
ok(el("board-summary").textContent.indexOf("10 Dec 2026") !== -1, "the board summary names the 10 Dec 2026 due date");
ok(el("receipt-list").innerHTML.indexOf("No receipts minted yet") !== -1, "no receipts are minted yet");
// Pay Bilal's December challan: a receipt is minted and saved.
// (The button is the bundle's only child node: setting innerHTML
// clears children, then the button is appended.)
var payBtn = el("challan-list").children[1].children[0];
fireEl(payBtn, "click");
ok(el("challan-list").children[1].innerHTML.indexOf("PAID") !== -1, "paying marks FEE-2026-2077 as paid");
ok(el("board-summary").textContent.indexOf("Rs 0 still to pay") !== -1, "nothing is due after paying");
eq(el("receipt-list").children.length, 1, "one receipt is minted after paying");
ok(el("receipt-list").children[0].innerHTML.indexOf("FEE-2026-") !== -1, "the receipt number starts with FEE-2026-");
ok((store["feepak-receipts"] || "").indexOf("FEE-2026-") !== -1, "the receipt persists in localStorage");
ok((store["feepak-challans"] || "").indexOf("FEE-2026-2077") !== -1, "the challans persist in localStorage");

// 2. Compare: 6 schools, Allied cheapest verified private, Govt last.
fire("tab-compare", "click");
eq(el("section-compare").style.display, "block", "compare section shows on tab click");
eq(el("section-board").style.display, "none", "board section hides on tab click");
eq(el("school-list").children.length, 6, "school list renders 6 schools");
ok(el("school-list").children[0].innerHTML.indexOf("Allied School") !== -1, "cheapest first is Allied School");
ok(el("school-list").children[0].innerHTML.indexOf("CHEAPEST VERIFIED PRIVATE") !== -1, "Allied carries the cheapest badge");
ok(el("school-list").children[0].innerHTML.indexOf("Rs 9,500") !== -1, "Allied charges Rs 9,500 a month");
ok(el("school-list").children[5].innerHTML.indexOf("Government school") !== -1, "last is the government school at Rs 0");
ok(el("cheapest-school-box").innerHTML.indexOf("Rs 9,500") !== -1, "cheapest box names Rs 9,500 a month");
ok(el("cheapest-school-box").innerHTML.indexOf("Rs 78,000") !== -1, "switching saves Rs 78,000 a year");
ok(el("school-summary").textContent.indexOf("5 private") !== -1, "summary counts 5 private schools");
el("school-search").value = "lahore";
fire("school-search", "input");
eq(el("school-list").children.length, 5, "searching Lahore finds 5 schools");
el("school-search").value = "";
fire("school-search", "input");
eq(el("school-list").children.length, 6, "clearing the search restores 6 schools");
el("school-city").value = "Islamabad";
fire("school-city", "change");
eq(el("school-list").children.length, 1, "the Islamabad filter finds 1 school");
ok(el("school-list").children[0].innerHTML.indexOf("Roots International") !== -1, "the Islamabad school is Roots International");
el("school-city").value = "all";
fire("school-city", "change");
eq(el("school-list").children.length, 6, "the all-cities filter restores 6 schools");
el("school-sort").value = "expensive";
fire("school-sort", "change");
ok(el("school-list").children[0].innerHTML.indexOf("Beaconhouse") !== -1, "most expensive first is Beaconhouse");
el("school-sort").value = "cheapest";
fire("school-sort", "change");

// 3. Planner: Rs 28,500 total, Rs 1,250 discount, Rs 27,250 to pay,
//    +12% hike to Rs 31,920, Rs 30,520 after the discount.
fire("tab-planner", "click");
eq(el("section-planner").style.display, "block", "planner section shows on tab click");
eq(el("planner-children").children.length, 2, "planner lists 2 children");
ok(el("planner-children").children[0].innerHTML.indexOf("Ayesha") !== -1, "first child is Ayesha");
ok(el("planner-children").children[0].innerHTML.indexOf("Rs 16,000") !== -1, "Ayesha costs Rs 16,000");
ok(el("planner-children").children[1].innerHTML.indexOf("Bilal") !== -1, "second child is Bilal");
ok(el("planner-children").children[1].innerHTML.indexOf("Rs 12,500") !== -1, "Bilal costs Rs 12,500");
ok(el("planner-result").innerHTML.indexOf("Rs 28,500") !== -1, "the planner total is Rs 28,500 a month");
ok(el("planner-result").innerHTML.indexOf("Rs 27,250") !== -1, "with the discount the family pays Rs 27,250");
ok(el("planner-result").innerHTML.indexOf("Rs 3,420") !== -1, "the hike adds Rs 3,420 a month");
ok(el("planner-result").innerHTML.indexOf("Rs 31,920") !== -1, "the hiked total is Rs 31,920 a month");
ok(el("planner-result").innerHTML.indexOf("Rs 30,520") !== -1, "after the discount the hiked total is Rs 30,520");
ok(el("planner-result").innerHTML.indexOf("Rs 15,000") !== -1, "the discount saves Rs 15,000 a year");
// Add a third child and check the totals move.
el("add-name").value = "Hassan";
el("add-class").value = "Class 1";
el("add-fee").value = "10000";
fire("add-child-btn", "click");
eq(el("planner-children").children.length, 3, "adding Hassan makes 3 children");
ok(el("planner-result").innerHTML.indexOf("Rs 38,500") !== -1, "three children total Rs 38,500 a month");
ok(el("planner-result").innerHTML.indexOf("Rs 37,500") !== -1, "with the Rs 1,000 discount the family pays Rs 37,500");
el("planner-discount-check").checked = false;
fire("planner-discount-check", "change");
ok(el("planner-result").innerHTML.indexOf("Rs 38,500") !== -1, "discount off means paying the full Rs 38,500");
el("planner-discount-check").checked = true;
fire("planner-discount-check", "change");

// 4. Reminders: late-fee calculator, checklist, spotter, red flags.
fire("tab-reminders", "click");
eq(el("section-reminders").style.display, "block", "reminders section shows on tab click");
ok(el("late-result").innerHTML.indexOf("Rs 13,500") !== -1, "paying on 11 Dec costs Rs 13,500 with the late fee");
ok(el("late-result").innerHTML.indexOf("LATE FEE RS 1,000") !== -1, "the late-fee verdict names Rs 1,000");
el("late-date-input").value = "2026-12-10";
fire("late-date-input", "change");
ok(el("late-result").innerHTML.indexOf("ON TIME") !== -1, "paying on 10 Dec is on time");
ok(el("late-result").innerHTML.indexOf("Rs 12,500") !== -1, "paying on time costs Rs 12,500");
el("late-date-input").value = "2026-12-11";
fire("late-date-input", "change");
ok(el("late-result").innerHTML.indexOf("Rs 13,500") !== -1, "restoring 11 Dec restores Rs 13,500");
eq(el("reminder-checklist").children.length, 4, "reminder checklist renders 4 items");
ok(el("reminder-progress").textContent.indexOf("1 of 4 done") !== -1, "1 of 4 reminders is done");
ok(el("reminder-progress").textContent.indexOf("25%") !== -1, "1 of 4 is 25%");
ok(el("reminder-progress").textContent.indexOf("Pay Bilal") !== -1, "the first pending item is paying Bilal's challan");
fireEl(el("reminder-checklist").children[0].children[0], "change");
ok(el("reminder-progress").textContent.indexOf("2 of 4 done") !== -1, "ticking the payment makes 2 of 4 done");
ok((store["feepak-reminders"] || "").indexOf("pay-bilal") !== -1, "the reminders persist in localStorage");
fireEl(el("reminder-checklist").children[0].children[0], "change");
ok(el("reminder-progress").textContent.indexOf("1 of 4 done") !== -1, "unticking the payment restores 1 of 4 done");
eq(el("spotter-list").children.length, 4, "spotter renders 4 statements");
eq(el("red-flags-list").children.length, 3, "red-flags list renders 3 flags");
ok(el("red-flags-list").children[0].innerHTML.indexOf("12% fee hike") !== -1, "red flag 1 is the 12% hike with no notice");
// children of each question: [text, Red flag button, Safe habit button, reason]
function answerSpotter(i, choice) {
  var q = el("spotter-list").children[i];
  fireEl(q.children[choice === "flag" ? 1 : 2], "click");
}
answerSpotter(0, "flag"); answerSpotter(1, "flag"); answerSpotter(2, "flag");
answerSpotter(3, "safe");
fire("spotter-btn", "click");
ok(el("spotter-result").innerHTML.indexOf("4 OF 4 RIGHT") !== -1, "all four spotter answers right scores 4 of 4");
ok((store["feepak-spotter"] || "").indexOf("hike-notice") !== -1, "spotter answers persist in localStorage");

// 5. Reset restores the canonical defaults.
fire("reset-demo", "click");
eq(el("section-board").style.display, "block", "reset returns to the board tab");
eq(el("challan-list").children.length, 3, "reset restores 3 challans");
ok(el("challan-list").children[1].innerHTML.indexOf("DUE") !== -1, "reset restores FEE-2026-2077 as due");
ok(el("board-total").innerHTML.indexOf("Rs 28,500") !== -1, "reset restores the Rs 28,500 family total");
ok(el("planner-result").innerHTML.indexOf("Rs 27,250") !== -1, "reset restores the Rs 27,250 pay-now total");
ok(el("reminder-progress").textContent.indexOf("1 of 4 done") !== -1, "reset restores 1 of 4 done");
ok(el("late-result").innerHTML.indexOf("Rs 13,500") !== -1, "reset restores the Rs 13,500 late-fee result");
eq(el("late-challan-select").value, "FEE-2026-2077", "reset restores the Bilal challan");
eq(el("late-date-input").value, "2026-12-11", "reset restores the 11 Dec payment date");

console.log("\n" + n + " DOM assertions passed.");
