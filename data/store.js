// 小账本 · 数据存储（纯本地 localStorage，不上传服务器）
window.JZ_STORE = (function () {
  var KEY = "jz_txns_v1";

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  function all() { return load(); }

  function add(t) {
    var list = load();
    t.id = "t" + Date.now() + Math.floor((load().length + 1)); // 稳定唯一（不依赖随机数）
    list.push(t);
    save(list);
    return t;
  }
  function remove(id) {
    save(load().filter(function (t) { return t.id !== id; }));
  }

  // ym: "YYYY-MM"
  function monthTxns(ym) {
    return load().filter(function (t) { return (t.date || "").slice(0, 7) === ym; })
      .sort(function (a, b) { return (b.date + b.id).localeCompare(a.date + a.id); });
  }
  function summary(ym) {
    var inc = 0, exp = 0;
    monthTxns(ym).forEach(function (t) {
      if (t.type === "income") inc += t.amount; else exp += t.amount;
    });
    return { income: inc, expense: exp, balance: inc - exp };
  }
  // 分类汇总（某月某类型）→ [{k,total,pct}]，降序
  function byCategory(ym, type) {
    var map = {}, tot = 0;
    monthTxns(ym).forEach(function (t) {
      if (t.type !== type) return;
      map[t.cat] = (map[t.cat] || 0) + t.amount; tot += t.amount;
    });
    var arr = Object.keys(map).map(function (k) {
      return { k: k, total: map[k], pct: tot ? map[k] / tot : 0 };
    });
    arr.sort(function (a, b) { return b.total - a.total; });
    return { rows: arr, total: tot };
  }
  function count() { return load().length; }
  function clearAll() { localStorage.removeItem(KEY); }

  function exportCSV() {
    var rows = [["日期", "类型", "分类", "金额", "备注"]];
    load().sort(function (a, b) { return (a.date + a.id).localeCompare(b.date + b.id); })
      .forEach(function (t) {
        var c = window.JZ_CAT(t.type, t.cat);
        rows.push([t.date, t.type === "income" ? "收入" : "支出", c.name, t.amount, (t.note || "").replace(/[\n,]/g, " ")]);
      });
    return "﻿" + rows.map(function (r) { return r.join(","); }).join("\n"); // BOM 防 Excel 乱码
  }

  return { all: all, add: add, remove: remove, monthTxns: monthTxns, summary: summary,
    byCategory: byCategory, count: count, clearAll: clearAll, exportCSV: exportCSV };
})();
