// 小账本 · 会员 / 权益（Stripe Payment Link，纯前端）
// 记账核心（记账、明细、月度汇总）永久免费；会员解锁：统计图表、预算提醒、导出 CSV。
// ⚠️ 纯前端权益可被技术用户绕过；正式防作弊需后端+Webhook+账号（v2）。
window.JZ_PAY = (function () {
  var STRIPE = {
    monthly: "https://buy.stripe.com/REPLACE_MONTHLY_LINK", // ¥12/月 —— 替换为你的 Stripe Payment Link
    yearly:  "https://buy.stripe.com/REPLACE_YEARLY_LINK"   // ¥98/年 —— 替换为你的 Stripe Payment Link
  };
  var KEY = "jz_pro_until";

  function isPro() {
    return parseInt(localStorage.getItem(KEY) || "0", 10) > Date.now();
  }
  function proUntilText() {
    var u = parseInt(localStorage.getItem(KEY) || "0", 10);
    return u > Date.now() ? new Date(u).toISOString().slice(0, 10) : "";
  }
  function grantPro(days) {
    var base = Math.max(Date.now(), parseInt(localStorage.getItem(KEY) || "0", 10));
    localStorage.setItem(KEY, String(base + days * 86400000));
  }
  function checkout(plan) { window.location.href = STRIPE[plan] || STRIPE.monthly; }
  function handleReturn() {
    var q = new URLSearchParams(location.search);
    if (q.get("paid") === "success") {
      var plan = q.get("plan") || "monthly";
      grantPro(plan === "yearly" ? 365 : 30);
      history.replaceState({}, "", location.pathname);
      return plan;
    }
    return null;
  }
  return { isPro: isPro, proUntilText: proUntilText, grantPro: grantPro,
    checkout: checkout, handleReturn: handleReturn, STRIPE: STRIPE };
})();
