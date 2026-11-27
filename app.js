// FeePak — page wiring. All rules live in logic.js; this file only renders.
// "Today" is pinned to 2026-11-27 so the sample figures (the December
// challans due 10 Dec 2026, the family total of Rs 28,500, the sibling
// discount of Rs 1,250, the 12% hike of Rs 3,420, and the 1 of 4
// reminders done) stay stable no matter when you open it.
(function () {
  var L = window.FeePakLogic;
  var TODAY = "2026-11-27";
  var TODAY_LABEL = "27 Nov 2026";
  var STORE_CHALLANS = "feepak-challans";
  var STORE_RECEIPTS = "feepak-receipts";
  var STORE_CHILDREN = "feepak-children";
  var STORE_PLANNER = "feepak-planner";
  var STORE_REMINDERS = "feepak-reminders";
  var STORE_SPOTTER = "feepak-spotter";

  function el(id) { return document.getElementById(id); }
  function rs(n) { return "Rs " + L.formatPKR(n); }

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var challans = loadJSON(STORE_CHALLANS, null);
  if (!challans) {
    challans = CHALLANS.slice();
    saveJSON(STORE_CHALLANS, challans);
  }
  var receipts = loadJSON(STORE_RECEIPTS, []);
  var children = loadJSON(STORE_CHILDREN, null);
  if (!children) {
    children = CHILDREN.slice();
    saveJSON(STORE_CHILDREN, children);
  }
  var plannerSettings = loadJSON(STORE_PLANNER, null);
  if (!plannerSettings) {
    plannerSettings = { discountPct: PLANNER_DEFAULT.discountPct,
      hikePct: PLANNER_DEFAULT.hikePct, discountOn: PLANNER_DEFAULT.discountOn };
    saveJSON(STORE_PLANNER, plannerSettings);
  }
  var defaultReminders = {};
  REMINDERS.forEach(function (it) { if (it.done) defaultReminders[it.id] = true; });
  var remindersDone = loadJSON(STORE_REMINDERS, defaultReminders);
  // Persist the initial reminder state so it survives a reload too.
  saveJSON(STORE_REMINDERS, remindersDone);
  var spotterAnswers = loadJSON(STORE_SPOTTER, {});
  el("planner-discount-check").checked = plannerSettings.discountOn;
  el("planner-hike-input").value = String(plannerSettings.hikePct);
  el("planner-discount-input").value = String(plannerSettings.discountPct);

  // ---- Tabs ----
  var TABS = ["board", "compare", "planner", "reminders"];
  function showTab(name) {
    TABS.forEach(function (t) {
      el("section-" + t).style.display = (t === name) ? "block" : "none";
      el("tab-" + t).className = "tab-btn" + (t === name ? " active" : "");
    });
  }
  TABS.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () { showTab(t); });
  });
  showTab("board");

  // ---- Challan board ----
  function renderBoard() {
    var total = L.familyTotal(children);
    var due = L.dueChallans(challans);
    var paid = L.paidAmount(challans);
    el("board-total").innerHTML = '<div class="total"><strong>' + rs(total) +
      " A MONTH \u00b7 " + children.length + " CHILDREN \u00b7 DECEMBER 2026</strong>" +
      "<p>Ayesha Rs 16,000 + Bilal Rs 12,500 = " + rs(total) +
      " a month. " + due.length + " challan" + (due.length === 1 ? "" : "s") +
      " still due \u2014 " + rs(L.dueAmount(challans)) + " \u2014 and " + rs(paid) +
      " already paid, including Bilal's late November challan of Rs 13,500.</p></div>";
    var box = el("challan-list");
    box.innerHTML = "";
    challans.forEach(function (c) {
      var div = document.createElement("div");
      var isPaid = c.status === "PAID";
      var isLate = c.status === "PAID_LATE";
      div.className = "bundle" + (isPaid ? " best" : "");
      var badge = isPaid
        ? '<span class="badge-ok">\u2713 PAID</span>'
        : (isLate
          ? '<span class="badge-risk">PAID LATE \u00b7 +RS 1,000</span>'
          : '<span class="badge-risk">DUE ' + DUE_LABEL.toUpperCase() + "</span>");
      var note = c.child + " \u00b7 " + c.className + " \u00b7 " + c.month +
        (isLate ? " \u00b7 paid late, Rs 12,500 + Rs 1,000 late fee" :
          (isPaid ? " \u00b7 paid " + (c.paidOn || "") : " \u00b7 pay by " + DUE_LABEL));
      div.innerHTML = "<div><h3>" + c.code + "</h3><p>" + note + "</p></div>" +
        '<div class="recv">' + rs(c.status === "PAID_LATE" ? c.paid : c.amount) +
        "<span>" + (isLate ? "paid, incl. late fee" : "challan amount") + "</span>" + badge + "</div>";
      if (c.status === "DUE") {
        var btn = document.createElement("button");
        btn.className = "save-btn";
        btn.textContent = "Pay " + rs(c.amount) + " now";
        btn.addEventListener("click", function () {
          var used = challans.map(function (x) { return x.code; })
            .concat(receipts.map(function (r) { return r.code; }));
          var receiptCode = L.mintReceiptNumber(used);
          var paidOn = TODAY;
          challans = L.payChallan(challans, c.code, receiptCode, paidOn);
          saveJSON(STORE_CHALLANS, challans);
          var receipt = { code: receiptCode, challan: c.code, child: c.child,
            month: c.month, amount: c.amount, paidOn: paidOn };
          receipts = L.saveReceipt(receipts, receipt);
          saveJSON(STORE_RECEIPTS, receipts);
          renderBoard();
        });
        div.appendChild(btn);
      }
      box.appendChild(div);
    });
    el("board-summary").textContent = challans.length + " sample challans \u00b7 " +
      L.dueChallans(challans).length + " due \u00b7 " + rs(L.dueAmount(challans)) +
      " still to pay by " + DUE_LABEL + " \u00b7 late fee Rs 1,000 flat after the 10th.";
    renderReceipts();
  }
  function renderReceipts() {
    var box = el("receipt-list");
    box.innerHTML = "";
    if (!receipts.length) {
      box.innerHTML = "<p>No receipts minted yet \u2014 pay a due challan above.</p>";
      return;
    }
    receipts.forEach(function (r) {
      var div = document.createElement("div");
      div.className = "bundle best";
      div.innerHTML = "<div><h3>" + r.code + "</h3><p>" + r.child + " \u00b7 " +
        r.month + " \u00b7 paid " + r.paidOn + "</p></div>" +
        '<div class="recv">' + rs(r.amount) + "<span>receipt for " + r.challan + "</span>" +
        '<span class="badge-ok">\u2713 PAID</span></div>';
      box.appendChild(div);
    });
  }
  renderBoard();

  // ---- School compare ----
  function renderSchools() {
    var q = el("school-search").value || "";
    var city = el("school-city").value || "all";
    var sort = el("school-sort").value || "cheapest";
    var rows = L.sortSchools(L.filterByCity(L.filterSchools(SCHOOLS, q), city), sort);
    var box = el("school-list");
    box.innerHTML = "";
    var cheapest = L.cheapestVerifiedPrivate(SCHOOLS);
    rows.forEach(function (s) {
      var div = document.createElement("div");
      var isBest = s.id === cheapest.id;
      var isCurrent = s.id === "CITY";
      var isGovt = s.type === "PUBLIC";
      div.className = "bundle" + (isBest ? " best" : "");
      var badge = isGovt
        ? '<span class="badge-ok">PUBLIC \u00b7 FREE</span>'
        : (isBest
          ? '<span class="badge-best">\u2605 CHEAPEST VERIFIED PRIVATE</span>'
          : (isCurrent
            ? '<span class="badge-ok">\u2713 VERIFIED \u00b7 AYESHA\u2019S SCHOOL</span>'
            : '<span class="badge-ok">\u2713 VERIFIED</span>'));
      div.innerHTML = "<div><h3>" + s.name + "</h3><p>" + s.city + " \u00b7 " +
        s.note + "</p></div>" +
        '<div class="recv">' + rs(s.fee) + "<span>per month, Class 6</span>" + badge + "</div>";
      box.appendChild(div);
    });
    var counts = L.countByType(SCHOOLS);
    el("school-summary").textContent = "Showing " + rows.length + " of " +
      SCHOOLS.length + " sample schools \u00b7 " + counts.PRIVATE +
      " private, " + counts.PUBLIC + " public \u00b7 all private schools verified.";
    var saving = L.switchingSaving(16000, cheapest.fee);
    el("cheapest-school-box").innerHTML = '<div class="total"><strong>CHEAPEST VERIFIED PRIVATE \u2014 ' +
      cheapest.name.toUpperCase() + " \u00b7 " + rs(cheapest.fee) + " PER MONTH</strong>" +
      "<p>" + cheapest.city + " \u00b7 " + cheapest.note +
      " Switching Ayesha from The City School (Rs 16,000) saves " +
      rs(saving.perMonth) + " a month, " + rs(saving.perYear) +
      " a year. The government school at Rs 0 is free, but it is public \u2014 never the cheapest private option.</p></div>";
  }
  renderSchools();
  el("school-search").addEventListener("input", renderSchools);
  el("school-city").addEventListener("change", renderSchools);
  el("school-sort").addEventListener("change", renderSchools);

  // ---- Family planner ----
  function renderPlanner() {
    var discountPct = parseFloat(el("planner-discount-input").value);
    var hikePct = parseFloat(el("planner-hike-input").value);
    var discountOn = el("planner-discount-check").checked;
    if (isNaN(discountPct) || discountPct < 0) discountPct = 0;
    if (isNaN(hikePct) || hikePct < 0) hikePct = 0;
    plannerSettings = { discountPct: discountPct, hikePct: hikePct, discountOn: discountOn };
    saveJSON(STORE_PLANNER, plannerSettings);
    var box = el("planner-children");
    box.innerHTML = "";
    children.forEach(function (c) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + c.name + "</h3><p>" + c.className +
        " \u00b7 " + c.school + (c.note ? " \u00b7 " + c.note : "") + "</p></div>" +
        '<div class="recv">' + rs(c.fee) + "<span>per month</span></div>";
      if (children.length > 1) {
        var btn = document.createElement("button");
        btn.className = "save-btn";
        btn.textContent = "Remove";
        btn.addEventListener("click", function () {
          children = L.removeChild(children, c.id);
          saveJSON(STORE_CHILDREN, children);
          renderPlanner();
          renderBoard();
        });
        div.appendChild(btn);
      }
      box.appendChild(div);
    });
    var s = L.plannerSummary(children, discountPct, hikePct, discountOn);
    el("planner-result").innerHTML = '<div class="total"><strong>' + rs(s.total) +
      " A MONTH \u00b7 YOU PAY " + rs(s.payNow) + " WITH THE DISCOUNT</strong>" +
      "<p>Family total " + rs(s.total) + " a month, " + rs(s.yearlyTotal) +
      " a year. Sibling discount " + discountPct + "% on " +
      (s.younger ? s.younger.name + "'s " + rs(s.younger.fee) : "the younger child") +
      " saves " + rs(s.discount) + " a month, " + rs(s.yearlySaved) +
      " a year. From " + HIKE_FROM + ", +" + hikePct + "% adds " +
      rs(s.hikeIncrease) + " a month, " + rs(s.yearlyIncrease) +
      " a year \u2014 the new total is " + rs(s.newTotal) + " a month, " +
      rs(s.payAfterHike) + " after the discount.</p></div>";
    el("planner-summary").textContent = children.length + " child" +
      (children.length === 1 ? "" : "ren") + " \u00b7 discount " +
      (discountOn ? discountPct + "% on the younger child" : "off") +
      " \u00b7 hike " + hikePct + "% from " + HIKE_FROM + ".";
  }
  renderPlanner();
  el("add-child-btn").addEventListener("click", function () {
    var name = (el("add-name").value || "").trim();
    var className = (el("add-class").value || "").trim();
    var fee = parseFloat(el("add-fee").value);
    if (!name || isNaN(fee) || fee <= 0) return;
    var school = "The City School";
    children = L.addChild(children, { name: name, className: className,
      school: school, fee: fee });
    saveJSON(STORE_CHILDREN, children);
    el("add-name").value = "";
    el("add-class").value = "";
    el("add-fee").value = "";
    renderPlanner();
    renderBoard();
  });
  ["planner-discount-check", "planner-hike-input", "planner-discount-input"].forEach(function (id) {
    el(id).addEventListener("input", renderPlanner);
    el(id).addEventListener("change", renderPlanner);
  });

  // ---- Late-fee calculator ----
  function checkLateFee() {
    var code = el("late-challan-select").value || "FEE-2026-2077";
    var payDate = el("late-date-input").value || "";
    var challan = L.findChallan(CHALLANS, code) || CHALLANS[1];
    var res = L.lateFee(payDate, challan.due, challan.amount, LATE_FEE);
    var box = el("late-result");
    if (res.daysLate === null) {
      box.innerHTML = '<div class="alert warn"><strong>PICK A PAYMENT DATE FIRST</strong>' +
        "<p>Choose the date you will pay " + challan.code + " (" +
        challan.child + ", " + challan.month + ", " + rs(challan.amount) +
        "). The challan is due " + DUE_LABEL + ".</p></div>";
      return;
    }
    if (res.onTime) {
      var when = res.daysLate === 0
        ? "paid on the due date itself"
        : Math.abs(res.daysLate) + " day" + (res.daysLate === -1 ? "" : "s") +
          " before the due date";
      box.innerHTML = '<div class="alert ok"><strong>\u2713 ON TIME \u2014 NO LATE FEE</strong><p>Paying on ' +
        payDate + " is " + when +
        " \u2014 the due date is " + DUE_LABEL + ". You pay " + rs(res.total) +
        ", the challan amount only.</p></div>";
    } else {
      box.innerHTML = '<div class="alert risk"><strong>LATE FEE RS 1,000 \u2014 ' +
        res.daysLate + " DAY" + (res.daysLate === 1 ? "" : "S") + " LATE</strong><p>Paying on " +
        payDate + " is " + res.daysLate + " day" + (res.daysLate === 1 ? "" : "s") +
        " after " + DUE_LABEL + ". The flat late fee is Rs 1,000, so " +
        challan.code + " costs " + rs(challan.amount) + " + Rs 1,000 = " +
        rs(res.total) + ". One day late costs the same as a month late \u2014 pay by the 10th.</p></div>";
    }
  }
  checkLateFee();
  el("late-btn").addEventListener("click", checkLateFee);
  el("late-challan-select").addEventListener("change", checkLateFee);
  el("late-date-input").addEventListener("change", checkLateFee);

  // ---- Reminders checklist ----
  function renderReminders() {
    var box = el("reminder-checklist");
    box.innerHTML = "";
    REMINDERS.forEach(function (it) {
      var done = !!remindersDone[it.id];
      var div = document.createElement("div");
      div.className = "checklist-item" + (done ? " done" : "");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = done;
      input.addEventListener("change", function () {
        remindersDone = L.toggleChecklist(remindersDone, it.id);
        saveJSON(STORE_REMINDERS, remindersDone);
        renderReminders();
      });
      var label = document.createElement("label");
      label.textContent = it.label + " \u2014 " + it.note;
      div.appendChild(input);
      div.appendChild(label);
      box.appendChild(div);
    });
    var prog = L.checklistProgress(REMINDERS, remindersDone);
    el("reminder-progress").textContent = prog.text + " (" + prog.pct + "%)" +
      (prog.allDone
        ? " \u2014 every reminder is done. December is covered."
        : " \u2014 still to do: " + L.pendingItems(REMINDERS, remindersDone)
          .map(function (it) { return it.label; }).join("; ") + ".");
  }
  renderReminders();

  // ---- Spotter quiz ----
  function renderSpotter() {
    var box = el("spotter-list");
    box.innerHTML = "";
    SPOTTER_FLAGS.forEach(function (f) {
      var div = document.createElement("div");
      div.className = "spotter-q";
      var p = document.createElement("p");
      p.textContent = f.text;
      div.appendChild(p);
      ["flag", "safe"].forEach(function (choice) {
        var btn = document.createElement("button");
        btn.className = "flag-btn" + (spotterAnswers[f.id] === choice ? " chosen" : "");
        btn.textContent = choice === "flag" ? "Red flag" : "Safe habit";
        btn.addEventListener("click", function () {
          spotterAnswers[f.id] = choice;
          saveJSON(STORE_SPOTTER, spotterAnswers);
          renderSpotter();
        });
        div.appendChild(btn);
      });
      var why = document.createElement("p");
      why.className = "hint";
      why.textContent = spotterAnswers[f.id]
        ? (spotterAnswers[f.id] === f.answer ? "\u2713 Right. " : "\u2717 Not quite. ") + f.why
        : "Tap Red flag or Safe habit to see why.";
      div.appendChild(why);
      box.appendChild(div);
    });
  }
  renderSpotter();
  el("spotter-btn").addEventListener("click", function () {
    var score = L.spotterScore(SPOTTER_FLAGS, spotterAnswers);
    el("spotter-result").innerHTML = '<div class="alert ' + (score.allRight ? "ok" : "warn") +
      '"><strong>' + score.text.toUpperCase() + "</strong><p>" +
      (score.allRight
        ? "All four right \u2014 you are a careful parent. The red flags are: a 12% hike with no written notice, a sibling discount the school never mentions, and a late fee on a challan the school sent late. The safe habit is getting the fee structure in writing before the term starts."
        : "You answered " + score.answered + " of " + score.total +
          ". Read the reason under each statement, then try again \u2014 one missed flag can cost Rs 1,000 a month, every month.") +
      "</p></div>";
  });

  // ---- All 3 red flags ----
  function renderRedFlags() {
    var box = el("red-flags-list");
    box.innerHTML = "";
    RED_FLAGS.forEach(function (flag, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + flag + "</h3></div>" +
        '<div class="recv"><span class="badge-risk">RED FLAG</span></div>';
      box.appendChild(div);
    });
  }
  renderRedFlags();

  el("reset-demo").addEventListener("click", function () {
    challans = CHALLANS.slice();
    receipts = [];
    children = CHILDREN.slice();
    plannerSettings = { discountPct: PLANNER_DEFAULT.discountPct,
      hikePct: PLANNER_DEFAULT.hikePct, discountOn: PLANNER_DEFAULT.discountOn };
    remindersDone = {};
    REMINDERS.forEach(function (it) { if (it.done) remindersDone[it.id] = true; });
    spotterAnswers = {};
    saveJSON(STORE_CHALLANS, challans);
    saveJSON(STORE_RECEIPTS, receipts);
    saveJSON(STORE_CHILDREN, children);
    saveJSON(STORE_PLANNER, plannerSettings);
    saveJSON(STORE_REMINDERS, remindersDone);
    saveJSON(STORE_SPOTTER, spotterAnswers);
    el("school-search").value = "";
    el("school-city").value = "all";
    el("school-sort").value = "cheapest";
    el("planner-discount-check").checked = plannerSettings.discountOn;
    el("planner-hike-input").value = String(plannerSettings.hikePct);
    el("planner-discount-input").value = String(plannerSettings.discountPct);
    el("late-challan-select").value = "FEE-2026-2077";
    el("late-date-input").value = "2026-12-11";
    el("add-name").value = "";
    el("add-class").value = "";
    el("add-fee").value = "";
    el("spotter-result").innerHTML = "";
    showTab("board");
    renderBoard();
    renderSchools();
    renderPlanner();
    checkLateFee();
    renderSpotter();
    renderReminders();
    renderRedFlags();
  });
})();
