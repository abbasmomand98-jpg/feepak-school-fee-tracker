// FeePak — pure logic, no DOM here, so it can be unit-tested in Node.
(function (root) {
  // Western thousands grouping, matching the figures used in the
  // mockups, slides and copy: 28500 -> "28,500",
  // 16000 -> "16,000", 41040 -> "41,040", 78000 -> "78,000".
  // Groups of three from the right.
  function formatPKR(n) {
    var s = String(Math.round(n));
    if (s.length <= 3) return s;
    var parts = [];
    while (s.length > 3) { parts.unshift(s.slice(-3)); s = s.slice(0, -3); }
    if (s) parts.unshift(s);
    return parts.join(",");
  }

  // ---- Family total ----
  //   Ayesha Rs 16,000 + Bilal Rs 12,500 = Rs 28,500/month.
  function familyTotal(children) {
    var total = 0;
    (children || []).forEach(function (c) {
      total += Math.max(0, Number(c.fee) || 0);
    });
    return total;
  }
  // The younger child is the one with the lowest monthly fee — the
  // child the sibling discount applies to. With one child there is no
  // younger child, so no discount.
  function youngerChild(children) {
    if (!children || children.length < 2) return null;
    var youngest = children[0];
    children.forEach(function (c) {
      if (Number(c.fee) < Number(youngest.fee)) youngest = c;
    });
    return youngest;
  }
  // Sibling discount: a percentage of the younger child's fee.
  //   10% of Bilal's Rs 12,500 = Rs 1,250/month.
  function siblingDiscount(children, pct) {
    var young = youngerChild(children);
    if (!young) return 0;
    return Math.round(Number(young.fee) * Math.max(0, Number(pct) || 0) / 100);
  }
  function totalAfterDiscount(total, discount) {
    return Math.max(0, Math.round(total) - Math.round(discount));
  }
  function yearly(amount) {
    return Math.round(Number(amount) || 0) * 12;
  }

  // ---- Annual hike ----
  //   12% of Rs 28,500 = +Rs 3,420/month = +Rs 41,040/year.
  //   New total Rs 31,920/month before the discount.
  function hikeProjection(total, pct) {
    var t = Math.max(0, Number(total) || 0);
    var p = Math.max(0, Number(pct) || 0);
    var increase = Math.round(t * p / 100);
    return { increase: increase, newTotal: t + increase,
             yearlyIncrease: increase * 12 };
  }
  // The discount after the hike is taken on the younger child's
  // hiked fee: Bilal Rs 12,500 x 1.12 = Rs 14,000, 10% of that is
  // Rs 1,400, so the family pays Rs 31,920 - Rs 1,400 = Rs 30,520.
  function hikedDiscount(children, discountPct, hikePct) {
    var young = youngerChild(children);
    if (!young) return 0;
    var hikedFee = Number(young.fee) * (1 + Math.max(0, Number(hikePct) || 0) / 100);
    return Math.round(hikedFee * Math.max(0, Number(discountPct) || 0) / 100);
  }
  // One summary for the planner: totals before and after the discount,
  // and the January projection with and without the discount.
  //   total 28,500; discount 1,250; payNow 27,250;
  //   hike +3,420; newTotal 31,920; newDiscount 1,400; payAfterHike 30,520.
  function plannerSummary(children, discountPct, hikePct, discountOn) {
    var total = familyTotal(children);
    var discount = discountOn ? siblingDiscount(children, discountPct) : 0;
    var payNow = totalAfterDiscount(total, discount);
    var hike = hikeProjection(total, hikePct);
    var newDiscount = discountOn
      ? hikedDiscount(children, discountPct, hikePct) : 0;
    var payAfterHike = totalAfterDiscount(hike.newTotal, newDiscount);
    return { total: total, discount: discount, payNow: payNow,
             yearlyTotal: yearly(total), yearlySaved: yearly(discount),
             hikeIncrease: hike.increase, newTotal: hike.newTotal,
             yearlyIncrease: hike.yearlyIncrease,
             newDiscount: newDiscount, payAfterHike: payAfterHike,
             younger: youngerChild(children) };
  }
  // Add a child to the planner (fees of 0 or below are not allowed).
  // Returns a new list; the original is unchanged.
  function addChild(children, child) {
    var fee = Math.max(0, Number(child.fee) || 0);
    if (!child.name || fee <= 0) return children.slice();
    var next = children.slice();
    next.push({ id: child.id || ("child-" + (next.length + 1)),
      name: child.name, className: child.className || "",
      school: child.school || "", fee: fee, eldest: false,
      note: "" });
    return next;
  }
  function removeChild(children, id) {
    return (children || []).filter(function (c) { return c.id !== id; });
  }

  // ---- Late fee ----
  // The late fee is a flat Rs 1,000 charged after the due date —
  // one day late costs the same as a month late.
  //   Pay 10 Dec 2026 -> 0 days late, no fee, Rs 12,500.
  //   Pay 11 Dec 2026 -> 1 day late, Rs 1,000 fee, Rs 13,500.
  function parseDate(s) {
    var parts = String(s || "").split("-");
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return isNaN(d.getTime()) ? null : d;
  }
  function daysBetween(a, b) {
    var da = parseDate(a), db = parseDate(b);
    if (!da || !db) return null;
    var ms = db.getTime() - da.getTime();
    return Math.round(ms / (1000 * 60 * 60 * 24));
  }
  function lateFee(payDate, dueDate, amount, fee) {
    var days = daysBetween(dueDate, payDate);
    if (days === null) return { daysLate: null, lateFee: 0,
      total: Math.max(0, Number(amount) || 0), onTime: null };
    var late = days > 0 ? Math.max(0, Number(fee) || 0) : 0;
    return { daysLate: days, lateFee: late,
      total: Math.max(0, Number(amount) || 0) + late,
      onTime: days <= 0 };
  }

  // ---- Challans ----
  function findChallan(challans, code) {
    var q = String(code || "").trim().toUpperCase();
    var found = null;
    (challans || []).forEach(function (c) {
      if (String(c.code).toUpperCase() === q) found = c;
    });
    return found;
  }
  function dueChallans(challans) {
    return (challans || []).filter(function (c) { return c.status === "DUE"; });
  }
  function dueAmount(challans) {
    var total = 0;
    dueChallans(challans).forEach(function (c) { total += Number(c.amount) || 0; });
    return total;
  }
  function paidAmount(challans) {
    var total = 0;
    (challans || []).forEach(function (c) {
      if (c.status === "PAID" || c.status === "PAID_LATE") total += Number(c.paid) || 0;
    });
    return total;
  }
  // Mint a receipt number for a payment: FEE-2026-XXXX, four digits,
  // never one already used. randFn is injected so tests can fix it.
  function mintReceiptNumber(usedCodes, randFn) {
    var rand = randFn || Math.random;
    var used = {};
    (usedCodes || []).forEach(function (c) { used[String(c).toUpperCase()] = true; });
    for (var i = 0; i < 100; i++) {
      var num = String(Math.floor(rand() * 9000) + 1000);
      var code = "FEE-2026-" + num;
      if (!used[code]) return code;
    }
    return null;
  }
  // Pay a challan: returns a new list with that challan marked PAID
  // and the minted receipt recorded. Unknown codes leave the list
  // unchanged.
  function payChallan(challans, code, receiptCode, paidOn) {
    var changed = false;
    var next = (challans || []).map(function (c) {
      if (String(c.code).toUpperCase() === String(code || "").trim().toUpperCase()) {
        changed = true;
        var copy = {};
        Object.keys(c).forEach(function (k) { copy[k] = c[k]; });
        copy.status = "PAID";
        copy.paidOn = paidOn || copy.due;
        copy.paid = Number(c.amount) || 0;
        copy.lateFee = 0;
        copy.receipt = receiptCode || c.code;
        return copy;
      }
      return c;
    });
    return changed ? next : challans;
  }
  // Saved receipts: keep the newest first, at most 5.
  function saveReceipt(saved, receipt) {
    var list = [receipt].concat(saved || []);
    return list.slice(0, 5);
  }

  // ---- Schools ----
  // Cheapest VERIFIED PRIVATE school by monthly fee — Allied School,
  // Lahore, at Rs 9,500. The government school at Rs 0 never wins:
  // it is public, not private, and the compare never mixes the two.
  function cheapestVerifiedPrivate(schools) {
    var best = null;
    (schools || []).forEach(function (s) {
      if (s.type === "PRIVATE" && s.status === "VERIFIED" &&
          (!best || s.fee < best.fee)) best = s;
    });
    return best;
  }
  function verifiedSchools(schools) {
    return (schools || []).filter(function (s) { return s.status === "VERIFIED"; });
  }
  function privateSchools(schools) {
    return (schools || []).filter(function (s) { return s.type === "PRIVATE"; });
  }
  function findSchool(schools, id) {
    var q = String(id || "").trim().toUpperCase();
    var found = null;
    (schools || []).forEach(function (s) { if (s.id.toUpperCase() === q) found = s; });
    return found;
  }
  // Search schools by name or city, case-insensitive.
  //   "lahore" -> 5 schools. "islamabad" -> 1 school. "" -> all.
  function filterSchools(schools, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return schools.slice();
    return schools.filter(function (s) {
      return (s.name + " " + s.city + " " + s.id).toLowerCase().indexOf(q) !== -1;
    });
  }
  function filterByCity(schools, city) {
    var q = String(city || "").trim().toLowerCase();
    if (!q || q === "all") return schools.slice();
    return schools.filter(function (s) { return s.city.toLowerCase() === q; });
  }
  // Sort schools: cheapest fee first, most expensive first, or by
  // city. In the cheapest sort, public schools always go last,
  // however low their fee is — the government school at Rs 0 sorts
  // last, so a private-school parent sees private fees first.
  function sortSchools(schools, mode) {
    var copy = schools.slice();
    function publicLast(a, b) {
      var pa = a.type === "PRIVATE" ? 0 : 1;
      var pb = b.type === "PRIVATE" ? 0 : 1;
      return pa - pb;
    }
    if (mode === "expensive") {
      copy.sort(function (a, b) { return b.fee - a.fee; });
    } else if (mode === "city") {
      copy.sort(function (a, b) {
        var r = a.city < b.city ? -1 : (a.city > b.city ? 1 : 0);
        return r !== 0 ? r : a.fee - b.fee;
      });
    } else {
      copy.sort(function (a, b) {
        var u = publicLast(a, b);
        return u !== 0 ? u : a.fee - b.fee;
      });
    }
    return copy;
  }
  function countByType(schools) {
    var out = { PRIVATE: 0, PUBLIC: 0 };
    (schools || []).forEach(function (s) {
      if (out.hasOwnProperty(s.type)) out[s.type]++;
    });
    out.total = schools.length;
    return out;
  }
  // What switching schools saves: current fee minus the cheapest
  // verified private fee, per month and per year.
  //   Rs 16,000 - Rs 9,500 = Rs 6,500/month = Rs 78,000/year.
  function switchingSaving(currentFee, cheapestFee) {
    var diff = Math.max(0, Number(currentFee) || 0) - Math.max(0, Number(cheapestFee) || 0);
    return { perMonth: diff, perYear: diff * 12 };
  }

  // ---- Spotter quiz ----
  // answers is an object keyed by flag id -> "flag" or "safe".
  //   All 4 right -> 4 of 4. Nothing answered -> 0 of 4.
  function spotterScore(flags, answers) {
    var correct = 0, answered = 0;
    flags.forEach(function (f) {
      var a = answers[f.id];
      if (a === "flag" || a === "safe") {
        answered++;
        if (a === f.answer) correct++;
      }
    });
    return { correct: correct, answered: answered, total: flags.length,
             text: correct + " of " + flags.length + " right",
             allRight: correct === flags.length && answered === flags.length };
  }

  // ---- Reminders checklist ----
  // done is an object keyed by reminder id -> true/false.
  //   Ahmed's defaults: 1 of 4 done (25%).
  function checklistProgress(items, done) {
    var n = 0;
    items.forEach(function (it) { if (done[it.id]) n++; });
    var pct = items.length ? Math.round(n / items.length * 100) : 0;
    return { done: n, total: items.length, pct: pct,
             text: n + " of " + items.length + " done",
             allDone: n === items.length && items.length > 0 };
  }
  function checklistKey(id) { return String(id); }
  function toggleChecklist(done, id) {
    var out = {};
    Object.keys(done).forEach(function (k) { out[k] = done[k]; });
    if (out[id]) delete out[id];
    else out[id] = true;
    return out;
  }
  function pendingItems(items, done) {
    return items.filter(function (it) { return !done[it.id]; });
  }

  var api = { formatPKR: formatPKR,
              familyTotal: familyTotal,
              youngerChild: youngerChild,
              siblingDiscount: siblingDiscount,
              totalAfterDiscount: totalAfterDiscount,
              yearly: yearly,
              hikeProjection: hikeProjection,
              hikedDiscount: hikedDiscount,
              plannerSummary: plannerSummary,
              addChild: addChild,
              removeChild: removeChild,
              parseDate: parseDate,
              daysBetween: daysBetween,
              lateFee: lateFee,
              findChallan: findChallan,
              dueChallans: dueChallans,
              dueAmount: dueAmount,
              paidAmount: paidAmount,
              mintReceiptNumber: mintReceiptNumber,
              payChallan: payChallan,
              saveReceipt: saveReceipt,
              cheapestVerifiedPrivate: cheapestVerifiedPrivate,
              verifiedSchools: verifiedSchools,
              privateSchools: privateSchools,
              findSchool: findSchool,
              filterSchools: filterSchools,
              filterByCity: filterByCity,
              sortSchools: sortSchools,
              countByType: countByType,
              switchingSaving: switchingSaving,
              spotterScore: spotterScore,
              checklistProgress: checklistProgress,
              checklistKey: checklistKey,
              toggleChecklist: toggleChecklist,
              pendingItems: pendingItems };
  if (typeof module !== "undefined") { module.exports = api; }
  else { root.FeePakLogic = api; }
})(typeof window !== "undefined" ? window : globalThis);
