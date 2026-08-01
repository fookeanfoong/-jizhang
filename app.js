// 小账本 · 主逻辑（纯静态 SPA，无后端 / 无 API）· 中英双语
(function () {
  var app = document.getElementById("app");
  var PAY = window.JZ_PAY, S = window.JZ_STORE, I = window.JZ_I18N;
  var state = { ym: monthNow(), addType: "expense", addCat: null, amount: "" };
  function t(k) { return I.t(k); }

  function monthNow() { return new Date().toISOString().slice(0, 7); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmt(n) { return (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function el(h) { var d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; }
  function esc(s){return (s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function shiftMonth(ym, d) {
    var dt = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + d, 1);
    return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0");
  }
  function disclaim() {
    return '<p class="disclaim">' + t("app") + " · " + t("tagline") + '<br>' +
      '<a href="/privacy">' + t("privacy") + '</a> · <a href="/terms">' + t("terms") + '</a></p>';
  }

  // ————— 明细（首页） —————
  function viewRecords() {
    var sum = S.summary(state.ym), txns = S.monthTxns(state.ym);
    var box = el('<div>' +
      '<div class="topbar"><h1>' + t("app") + '</h1><span class="mut">' + (PAY.isPro() ? t("member") : '') + '</span></div>' +
      '<div class="card"><div class="month-nav">' +
        '<button data-m="-1">‹</button><div class="ym">' + I.mlabel(state.ym) + '</div><button data-m="1">›</button>' +
      '</div><div class="summary">' +
        '<div><div class="v exp">' + fmt(sum.expense) + '</div><div class="l">' + t("expense") + '</div></div>' +
        '<div><div class="v inc">' + fmt(sum.income) + '</div><div class="l">' + t("income") + '</div></div>' +
        '<div><div class="v">' + fmt(sum.balance) + '</div><div class="l">' + t("balance") + '</div></div>' +
      '</div></div><div id="list"></div>' + disclaim() + '</div>');

    var list = box.querySelector("#list");
    if (!txns.length) {
      list.appendChild(el('<div class="empty"><span class="e">🧾</span>' + t("empty_records") + '<br>' + t("empty_hint") + '</div>'));
    } else {
      var groups = {}, order = [];
      txns.forEach(function (x) { if (!groups[x.date]) { groups[x.date] = []; order.push(x.date); } groups[x.date].push(x); });
      order.forEach(function (d) {
        var de = 0, di = 0;
        groups[d].forEach(function (x) { if (x.type === "income") di += x.amount; else de += x.amount; });
        var g = el('<div class="day-group"><div class="day-head"><span>' + d.slice(5) + '</span>' +
          '<span>' + (de ? t("d_exp") + " " + fmt(de) : "") + (di ? "  " + t("d_inc") + " " + fmt(di) : "") + '</span></div></div>');
        groups[d].forEach(function (x) {
          var c = window.JZ_CAT(x.type, x.cat);
          var row = el('<div class="txn"><div class="ico">' + c.ico + '</div>' +
            '<div class="mid"><div class="cat">' + esc(I.cat(c)) + '</div>' +
            (x.note ? '<div class="note">' + esc(x.note) + '</div>' : '') + '</div>' +
            '<div class="amt ' + (x.type === "income" ? "inc" : "exp") + '">' + (x.type === "income" ? "+" : "-") + fmt(x.amount) + '</div>' +
            '<div class="del">✕</div></div>');
          row.querySelector(".del").onclick = function () { if (confirm(t("del_confirm"))) { S.remove(x.id); route("records"); } };
          g.appendChild(row);
        });
        list.appendChild(g);
      });
    }
    box.querySelectorAll(".month-nav button").forEach(function (b) {
      b.onclick = function () { state.ym = shiftMonth(state.ym, +b.getAttribute("data-m")); route("records"); };
    });
    return box;
  }

  // ————— 记一笔 —————
  function viewAdd() {
    if (!state.addCat) state.addCat = window.JZ_CATS[state.addType][0].k;
    var box = el('<div>' +
      '<div class="topbar"><h1>' + t("add_title") + '</h1><span class="mut" id="closeAdd">' + t("cancel") + '</span></div>' +
      '<div class="type-tog"><button data-t="expense">' + t("expense") + '</button><button data-t="income">' + t("income") + '</button></div>' +
      '<div class="amount-box"><span class="cur">¥</span><span class="num" id="amt">0.00</span></div>' +
      '<div class="cat-grid" id="cats"></div>' +
      '<div class="field"><label>' + t("note") + '</label><input id="note" placeholder="' + t("note_ph") + '" maxlength="40"/></div>' +
      '<div class="field"><label>' + t("date") + '</label><input id="date" type="date" value="' + today() + '"/></div>' +
      '<div class="keypad" id="pad"></div></div>');

    function renderType() {
      box.querySelectorAll(".type-tog button").forEach(function (b) {
        var on = b.getAttribute("data-t") === state.addType;
        b.className = on ? "on " + (state.addType === "income" ? "inc" : "exp") : "";
      });
      var grid = box.querySelector("#cats"); grid.innerHTML = "";
      window.JZ_CATS[state.addType].forEach(function (c) {
        var cell = el('<div class="cat-cell' + (c.k === state.addCat ? " on" : "") + '"><div class="c-ico">' + c.ico + '</div><div class="c-nm">' + I.cat(c) + '</div></div>');
        cell.onclick = function () { state.addCat = c.k; renderType(); };
        grid.appendChild(cell);
      });
    }
    function renderAmt() { box.querySelector("#amt").textContent = state.amount === "" ? "0.00" : state.amount; }

    box.querySelectorAll(".type-tog button").forEach(function (b) {
      b.onclick = function () { state.addType = b.getAttribute("data-t"); state.addCat = window.JZ_CATS[state.addType][0].k; renderType(); };
    });
    box.querySelector("#closeAdd").onclick = function () { state.amount = ""; route("records"); };

    var keys = ["7", "8", "9", "del", "4", "5", "6", "save", "1", "2", "3", "0", "00", "."];
    var pad = box.querySelector("#pad");
    keys.forEach(function (k) {
      var cls = k === "save" ? "save" : (k === "del" ? "op" : "");
      var label = k === "del" ? "⌫" : (k === "save" ? t("save") : k);
      var b = el('<button class="' + cls + '">' + label + '</button>');
      b.onclick = function () { onKey(k, renderAmt, box); };
      pad.appendChild(b);
    });
    renderType(); renderAmt();
    return box;
  }

  function onKey(k, renderAmt, box) {
    var a = state.amount;
    if (k === "del") a = a.slice(0, -1);
    else if (k === "save") return saveTxn(box);
    else if (k === ".") { if (a.indexOf(".") < 0) a = (a || "0") + "."; }
    else { if (a.indexOf(".") >= 0 && a.split(".")[1].length >= 2) return; if (a === "0") a = ""; a += k; }
    state.amount = a; renderAmt();
  }
  function saveTxn(box) {
    var amt = parseFloat(state.amount);
    if (!amt || amt <= 0) { alert(t("enter_amount")); return; }
    S.add({ type: state.addType, amount: Math.round(amt * 100) / 100, cat: state.addCat,
      note: box.querySelector("#note").value.trim(), date: box.querySelector("#date").value || today() });
    state.amount = "";
    state.ym = (box.querySelector("#date").value || today()).slice(0, 7);
    route("records");
  }

  // ————— 统计（会员） —————
  var PIE = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#84CC16"];
  function viewStats() {
    if (!PAY.isPro()) return lockView(t("stats_title"), t("lock_sub"));
    var cat = S.byCategory(state.ym, "expense");
    var box = el('<div><div class="topbar"><h1>' + t("stats_title") + '</h1><span class="mut">' + state.ym + '</span></div>' +
      '<div class="card"><div class="month-nav"><button data-m="-1">‹</button>' +
      '<div class="ym">' + I.mlabel(state.ym) + " " + t("expense_suffix") + '</div><button data-m="1">›</button></div>' +
      '<div id="chart"></div></div>' + disclaim() + '</div>');
    var chart = box.querySelector("#chart");
    if (!cat.total) { chart.appendChild(el('<div class="empty"><span class="e">📊</span>' + t("empty_stats") + '</div>')); }
    else {
      var wrap = el('<div class="pie-wrap"></div>');
      wrap.appendChild(el(pieSVG(cat.rows)));
      var legend = el('<div class="legend"></div>');
      cat.rows.forEach(function (r, i) {
        var c = window.JZ_CAT("expense", r.k);
        legend.appendChild(el('<div class="lg"><span class="dot" style="background:' + PIE[i % PIE.length] + '"></span>' +
          c.ico + " " + I.cat(c) + '<span class="pc">¥' + fmt(r.total) + ' · ' + Math.round(r.pct * 100) + '%</span></div>'));
      });
      wrap.appendChild(legend);
      chart.appendChild(wrap);
    }
    box.querySelectorAll(".month-nav button").forEach(function (b) {
      b.onclick = function () { state.ym = shiftMonth(state.ym, +b.getAttribute("data-m")); route("stats"); };
    });
    return box;
  }
  function pieSVG(rows) {
    var cx = 70, cy = 70, r = 60, a = -Math.PI / 2, paths = "";
    rows.forEach(function (row, i) {
      var ang = row.pct * Math.PI * 2, a2 = a + ang, large = ang > Math.PI ? 1 : 0;
      if (rows.length === 1) { paths += '<circle cx="70" cy="70" r="60" fill="' + PIE[0] + '"/>'; }
      else {
        var x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        paths += '<path d="M70,70 L' + x1.toFixed(2) + ',' + y1.toFixed(2) + ' A60,60 0 ' + large + ',1 ' + x2.toFixed(2) + ',' + y2.toFixed(2) + ' Z" fill="' + PIE[i % PIE.length] + '"/>';
      }
      a = a2;
    });
    return '<svg width="140" height="140" viewBox="0 0 140 140">' + paths + '<circle cx="70" cy="70" r="34" fill="#fff"/></svg>';
  }
  function lockView(title, sub) {
    var box = el('<div><div class="topbar"><h1>' + title + '</h1></div>' +
      '<div class="card lock"><div class="lk">🔒</div><p style="margin:10px 0 2px;font-size:16px">' + title + ' ' + t("lock_is_member") + '</p>' +
      '<p class="mut" style="color:var(--muted);font-size:13px">' + sub + '</p></div>' + proCard() + '</div>');
    bindPro(box); return box;
  }

  // ————— 我的 —————
  function viewMe() {
    var pro = PAY.isPro(), cur = I.lang();
    var box = el('<div><div class="topbar"><h1>' + t("me_title") + '</h1></div>' +
      (pro ? '<div class="card" style="text-align:center"><span class="badge">' + t("member_active") + '</span><p class="mut" style="margin-top:8px;color:var(--muted)">' + t("valid_until") + ' ' + PAY.proUntilText() + '</p></div>' : proCard()) +
      '<div class="card">' +
        '<div class="me-row"><span>' + t("lang_label") + '</span><span><button class="langbtn" data-l="zh">中文</button> <button class="langbtn" data-l="en">English</button></span></div>' +
        row(t("count_label"), S.count() + (t("count_unit") ? " " + t("count_unit") : ""), null) +
        row(t("export_csv") + (pro ? "" : " 🔒"), "", "export") +
        row(t("clear_data"), "", "clear") +
      '</div>' +
      '<div class="card">' +
        '<div class="me-row"><a href="/privacy">' + t("privacy") + '</a><span class="r">›</span></div>' +
        '<div class="me-row"><a href="/terms">' + t("terms") + '</a><span class="r">›</span></div>' +
        '<div class="me-row"><span>' + t("contact") + '</span><span class="r">fookeanfoong@gmail.com</span></div>' +
      '</div><p class="disclaim">' + t("app") + ' · ' + t("tagline").split("·")[0].trim() + '</p></div>');

    // 语言按钮
    box.querySelectorAll(".langbtn").forEach(function (b) {
      var active = b.getAttribute("data-l") === cur;
      b.style.cssText = "border:1px solid var(--line);border-radius:8px;padding:4px 10px;font-size:13px;cursor:pointer;" +
        (active ? "background:var(--brand);color:#fff;border-color:var(--brand)" : "background:var(--card);color:var(--muted)");
      b.onclick = function () { I.setLang(b.getAttribute("data-l")); route("me"); };
    });
    bindPro(box);
    box.querySelectorAll("[data-act]").forEach(function (n) {
      n.onclick = function () {
        var act = n.getAttribute("data-act");
        if (act === "export") { if (!pro) return route("stats"); doExport(); }
        else if (act === "clear") { if (confirm(t("clear_confirm"))) { S.clearAll(); alert(t("cleared")); route("me"); } }
      };
    });
    return box;
    function row(l, r, act) {
      return '<div class="me-row"' + (act ? ' data-act="' + act + '" style="cursor:pointer"' : '') + '><span>' + l + '</span><span class="r">' + r + (act ? ' ›' : '') + '</span></div>';
    }
  }
  function doExport() {
    var blob = new Blob([S.exportCSV()], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "ledger-" + today() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function proCard() {
    return '<div class="pro-card"><div style="font-size:14px;opacity:.9">' + t("pro_title") + '</div>' +
      '<div class="price">¥12<small> / ' + (I.lang() === "en" ? "mo" : "月") + '</small></div>' +
      '<ul><li>' + t("pro_f1") + '</li><li>' + t("pro_f2") + '</li><li>' + t("pro_f3") + '</li><li>' + t("pro_f4") + '</li></ul>' +
      '<button class="btn" data-buy="monthly">' + t("buy_month") + '</button>' +
      '<button class="btn gy" data-buy="yearly">' + t("buy_year") + '</button></div>';
  }
  function bindPro(box) { box.querySelectorAll("[data-buy]").forEach(function (b) { b.onclick = function () { PAY.checkout(b.getAttribute("data-buy")); }; }); }

  // ————— 路由 —————
  var VIEWS = { records: viewRecords, add: viewAdd, stats: viewStats, me: viewMe };
  function updateTabbar(name) {
    var labels = { records: t("tab_records"), stats: t("tab_stats"), me: t("tab_me") };
    document.querySelectorAll(".tabbar a[data-t]").forEach(function (a) {
      a.classList.toggle("on", a.dataset.t === name);
      var tl = a.querySelector(".tl"); if (tl) tl.textContent = labels[a.dataset.t] || "";
    });
  }
  function route(name) {
    name = VIEWS[name] ? name : "records";
    app.innerHTML = ""; app.appendChild(VIEWS[name]());
    updateTabbar(name); window.scrollTo(0, 0); location.hash = name;
  }
  window.__route = route;

  var paid = PAY.handleReturn();
  var start = (location.hash || "#records").slice(1);
  route(VIEWS[start] ? start : "records");
  if (paid) setTimeout(function () { alert(t("pay_success")); }, 300);
})();
