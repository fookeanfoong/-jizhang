// 小账本 · 国际化（中 / 英）
window.JZ_I18N = (function () {
  var KEY = "jz_lang";
  var MON_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var DICT = {
    zh: {
      app:"小账本", tab_records:"明细", tab_stats:"统计", tab_me:"我的",
      member:"会员", expense:"支出", income:"收入", balance:"结余",
      add_title:"记一笔", cancel:"取消", note:"备注", note_ph:"点这里写备注（可选）",
      date:"日期", save:"保存", enter_amount:"请输入金额", del_confirm:"删除这笔记录？",
      empty_records:"本月还没有记账", empty_hint:"点下方 ＋ 记第一笔", empty_stats:"本月暂无支出",
      stats_title:"统计", expense_suffix:"支出", d_exp:"支", d_inc:"收",
      lock_is_member:"是会员功能", lock_sub:"看清每月钱花在哪，分类占比一目了然",
      pro_title:"✦ 小账本会员", pro_f1:"统计图表 · 分类占比", pro_f2:"预算提醒（即将上线）",
      pro_f3:"导出 CSV 表格", pro_f4:"支持后续更多功能",
      buy_month:"开通月度会员 ¥12", buy_year:"年度会员 ¥98（省 ¥46）",
      me_title:"我的", member_active:"✓ 会员生效中", valid_until:"有效期至",
      count_label:"记账笔数", count_unit:"笔", export_csv:"导出 CSV", clear_data:"清空数据",
      privacy:"隐私政策", terms:"服务条款", contact:"联系我们",
      clear_confirm:"确定清空所有记账数据？此操作不可恢复。", cleared:"已清空",
      pay_success:"开通成功，会员已生效，感谢支持！",
      lang_label:"语言 / Language", tagline:"极简记账 · 数据仅保存在你的手机本地，不上传服务器"
    },
    en: {
      app:"Ledger", tab_records:"Records", tab_stats:"Stats", tab_me:"Me",
      member:"Member", expense:"Expense", income:"Income", balance:"Balance",
      add_title:"Add", cancel:"Cancel", note:"Note", note_ph:"Add a note (optional)",
      date:"Date", save:"Save", enter_amount:"Enter an amount", del_confirm:"Delete this record?",
      empty_records:"No records this month", empty_hint:"Tap ＋ below to add your first", empty_stats:"No expenses this month",
      stats_title:"Stats", expense_suffix:"Expenses", d_exp:"Exp", d_inc:"Inc",
      lock_is_member:"is a Member feature", lock_sub:"See where your money goes each month, by category",
      pro_title:"✦ Ledger Member", pro_f1:"Charts · category breakdown", pro_f2:"Budget alerts (coming soon)",
      pro_f3:"Export to CSV", pro_f4:"More features to come",
      buy_month:"Get Monthly ¥12", buy_year:"Yearly ¥98 (save ¥46)",
      me_title:"Me", member_active:"✓ Member active", valid_until:"Valid until",
      count_label:"Records", count_unit:"", export_csv:"Export CSV", clear_data:"Clear data",
      privacy:"Privacy Policy", terms:"Terms of Service", contact:"Contact",
      clear_confirm:"Clear all records? This cannot be undone.", cleared:"Cleared",
      pay_success:"Success! Membership activated. Thank you!",
      lang_label:"语言 / Language", tagline:"Simple expense tracker · Data stays on your device, never uploaded"
    }
  };
  function detect() { var l = (navigator.language || "zh").toLowerCase(); return l.indexOf("zh") === 0 ? "zh" : "en"; }
  function lang() { return localStorage.getItem(KEY) || detect(); }
  function setLang(l) { localStorage.setItem(KEY, l); }
  function t(k) { var d = DICT[lang()] || DICT.zh; return d[k] != null ? d[k] : (DICT.zh[k] || k); }
  // 月份标签：zh "2026 年 08 月"，en "Aug 2026"
  function mlabel(ym) {
    var y = ym.slice(0, 4), m = +ym.slice(5, 7);
    return lang() === "en" ? (MON_EN[m - 1] + " " + y) : (y + " 年 " + String(m).padStart(2, "0") + " 月");
  }
  // 分类本地化名
  function cat(c) { return lang() === "en" ? (c.en || c.name) : c.name; }
  return { t: t, lang: lang, setLang: setLang, mlabel: mlabel, cat: cat };
})();
