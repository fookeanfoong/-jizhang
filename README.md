# 小账本 · 极简记账

极简好用的记账 App —— 收支一目了然、分类统计、支持离线。
纯静态 PWA，**无后端、无 API、零成本**，数据只存本地（localStorage），可安装到华为/桌面。

## 结构
```
index.html            外壳（SPA + 底部导航）
styles.css            主题（浅色 + 翠绿）
app.js                记账 / 明细 / 统计 / 我的 + 数字键盘
payment.js            会员（Stripe Payment Link）
data/categories.js    收支分类库
data/store.js         本地数据存储 + 汇总 + CSV 导出
manifest.webmanifest / sw.js / icons/   PWA
privacy.html / terms.html               法务页（华为上架用）
vercel.json           cleanUrls
```

## 功能
- 免费：记一笔（支出/收入·分类·备注·日期）、明细（按月/按日）、月度收支结余
- 会员（¥12/月）：统计图表（分类占比饼图）、导出 CSV、预算提醒（规划中）

## 本地预览
```bash
python3 -m http.server 8080   # 打开 http://localhost:8080
```

## 部署（Vercel）
导入本仓库 → Framework 选 Other → Deploy。`vercel.json` 已开 cleanUrls，法务页可用 `/privacy`、`/terms`。

## 付费（Stripe）
在 `payment.js` 顶部把 `STRIPE.monthly` / `STRIPE.yearly` 换成你的 Payment Link；
成功跳转填 `https://你的域名/?paid=success&plan=monthly`。局限与 v2 同玄机（前端权益，正式防作弊需后端）。

## 华为上架
流程同玄机：Vercel 部署 → PWABuilder（Other Android + 签名 New）→ 配 assetlinks → AGC 上传。
详见上架素材：`store-listing.md`。
