// 小账本 · 分类库（支出 / 收入）· 中英双语
window.JZ_CATS = {
  expense: [
    { k: "food",     name: "餐饮", en: "Food",      ico: "🍜" },
    { k: "transport",name: "交通", en: "Transport", ico: "🚗" },
    { k: "shopping", name: "购物", en: "Shopping",  ico: "🛍️" },
    { k: "fun",      name: "娱乐", en: "Fun",       ico: "🎮" },
    { k: "home",     name: "居住", en: "Housing",   ico: "🏠" },
    { k: "phone",    name: "通讯", en: "Phone",     ico: "📱" },
    { k: "medical",  name: "医疗", en: "Medical",   ico: "💊" },
    { k: "edu",      name: "教育", en: "Education", ico: "📚" },
    { k: "clothes",  name: "服饰", en: "Clothing",  ico: "👕" },
    { k: "daily",    name: "日用", en: "Daily",     ico: "🧴" },
    { k: "social",   name: "人情", en: "Gifts",     ico: "🎁" },
    { k: "travel",   name: "旅行", en: "Travel",    ico: "✈️" },
    { k: "pet",      name: "宠物", en: "Pet",       ico: "🐾" },
    { k: "other_e",  name: "其他", en: "Other",     ico: "📦" }
  ],
  income: [
    { k: "salary",   name: "工资", en: "Salary",    ico: "💰" },
    { k: "parttime", name: "兼职", en: "Part-time", ico: "💼" },
    { k: "invest",   name: "理财", en: "Investment",ico: "📈" },
    { k: "redpack",  name: "红包", en: "Gift Money",ico: "🧧" },
    { k: "reimburse",name: "报销", en: "Reimburse", ico: "🧾" },
    { k: "other_i",  name: "其他", en: "Other",     ico: "💵" }
  ]
};
window.JZ_CAT = function (type, key) {
  var arr = window.JZ_CATS[type] || [];
  for (var i = 0; i < arr.length; i++) if (arr[i].k === key) return arr[i];
  return { k: key, name: "其他", en: "Other", ico: type === "income" ? "💵" : "📦" };
};
