/* سرور ساختگی فقط برای توسعه. وقتی USE_MOCK=false باشد هیچ‌چیز از این فایل استفاده نمی‌شود.
 * هنگام اتصال به بکند می‌توانید این فایل و تگ <script> آن را از index.html کامل حذف کنید. */
(function () {
  if (!APP_CONFIG.USE_MOCK) return;
  const day = 864e5,
    iso = (d) => new Date(Date.UTC(2026, 4, 3, 10, 30) - d * day).toISOString();
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 150));
  const names = [
    "زینب نوری",
    "علی محمدی",
    "سارا محمدی",
    "رضا کریمی",
    "مریم احمدی",
    "حسین رضایی",
  ];
  const users = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    name: names[i % 6],
    email: `user${i + 1}@example.com`,
    phone: "0912" + (1000000 + i),
    birth_date: "1990-04-02",
    address: "مثال",
    active: i % 3 !== 1,
    created_at: i % 4 === 0 ? iso(i) : iso(35 + i * 3),
  }));
  const isNew = (u) => u.created_at > iso(30);
  const orders = Array.from({ length: 48 }, (_, i) => {
    const u = users[i % 5];
    return {
      id: 126 + i,
      customer: { id: u.id, name: u.name, phone: u.phone },
      address: "مثال",
      shipping_method: "پست پیشتاز",
      shipping_cost: 200000,
      payment_status: i % 9 === 4 ? "pending" : "paid",
      status: i % 9 === 4 ? "new" : i % 4 === 0 ? "completed" : "shipped",
      created_at: iso(i),
      shipped_at: iso(i - 1),
      items: [
        { name: "گوشی شیائومی", variant: "256GB", price: 1450000, qty: 2 },
      ],
    };
  });
  const total = (o) =>
    o.items.reduce((s, i) => s + i.price * i.qty, 0) + o.shipping_cost;
  const tabs = {
    all: () => true,
    paid: (o) => o.payment_status === "paid",
    pending: (o) => o.payment_status === "pending",
    completed: (o) => o.status === "completed",
  };
  const cats = ["موبایل", "لپ تاپ", "لوازم جانبی", "لوازم خانگی"].map(
    (name, i) => ({ id: i + 1, name }),
  );
  let store = {
    name: "مدیر فروشگاه",
    phone: "09132562145",
    instagram: "example",
    telegram: "",
    rubika: "",
    whatsapp: "",
    address: "مثال",
  };
  let admins = [
    {
      id: 1,
      name: "سارا جدیدی",
      phone: "09130120458",
      permissions: ["dashboard", "orders", "products", "reviews"],
      active: true,
    },
  ];
  const prods = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    name: "گوشی موبایل شیائومی " + (i + 1),
    code: "P-" + (1000 + i),
    brand: "شیائومی",
    category_id: 1 + (i % 4),
    description: "",
    images: ["", "", "", ""],
    price: 98000000 - i * 500000,
    discount_percent: 0,
    specs: ["ضدآب"],
    colors: ["آبی"],
    sizes: ["متوسط"],
    show_rating: true,
    show_in_suggestions: false,
    show_in_products: true,
    in_stock: i % 6 !== 5,
  }));
  const reviews = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    text: "پیام تست ".repeat(9).trim(),
    visible: i % 5 !== 4,
    product: {
      id: prods[i].id,
      name: prods[i].name,
      code: prods[i].code,
      image: "",
    },
    customer: { name: users[i % 6].name },
    created_at: iso(i * 2),
  }));
  const norm = (v) =>
    String(v)
      .toLowerCase()
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776)
      .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632);
  const has = (txt, q) => norm(txt).includes(norm(q));
  let seq = 100;
  const page = (arr, q) => {
    const lim = Number(q.limit) || arr.length || 1,
      p = Number(q.page) || 1;
    return { items: arr.slice((p - 1) * lim, p * lim), total: arr.length };
  };
  const find = (arr, id) => {
    const x = arr.find((e) => e.id === Number(id));
    if (!x) throw new Error("404");
    return x;
  };
  const del = (arr, id) => {
    arr.splice(arr.indexOf(find(arr, id)), 1);
    return {};
  };
  const catName = (p) =>
    (cats.find((c) => c.id === Number(p.category_id)) || {}).name || "—";

  const R = [
    ["GET", /^\/me$/, () => ({ name: "مدیر فروشگاه" })],
    ["PATCH", /^\/me\/password$/, () => ({})],
    ["GET", /^\/admins$/, () => ({ items: admins.slice(), total: admins.length })],
    [
      "POST",
      /^\/admins$/,
      (m, q, body) => {
        const admin = { ...body, id: ++seq };
        admins.unshift(admin);
        return admin;
      },
    ],
    [
      "PUT",
      /^\/admins\/(\d+)$/,
      (m, q, body) => Object.assign(find(admins, m[1]), body),
    ],
    ["DELETE", /^\/admins\/(\d+)$/, (m) => del(admins, m[1])],
    [
      "GET",
      /^\/dashboard\/stats$/,
      () => ({
        customers: users.length,
        products: prods.length,
        orders: orders.length,
        sales: orders.filter(tabs.paid).reduce((s, o) => s + total(o), 0),
      }),
    ],
    [
      "GET",
      /^\/store$/,
      () => ({ ...store }),
    ],
    ["PUT", /^\/store$/, (m, q, body) => Object.assign(store, body)],
    [
      "GET",
      /^\/orders$/,
      (m, q) => ({
        ...page(
          orders.filter(
            (o) =>
              (tabs[q.tab] || tabs.all)(o) &&
              (!q.user_id || o.customer.id === Number(q.user_id)),
          ),
          q,
        ),
        counts: Object.fromEntries(
          Object.keys(tabs).map((k) => [k, orders.filter(tabs[k]).length]),
        ),
      }),
    ],
    ["GET", /^\/orders\/(\d+)$/, (m) => find(orders, m[1])],
    [
      "PATCH",
      /^\/orders\/(\d+)\/status$/,
      (m, q, b) => Object.assign(find(orders, m[1]), { status: b.status }),
    ],
    [
      "GET",
      /^\/products$/,
      (m, q) => {
        const r = page(
          prods.filter(
            (p) =>
              (!q.q || has(p.name + " " + p.code, q.q)) &&
              (!q.category || p.category_id === Number(q.category)),
          ),
          q,
        );
        return {
          ...r,
          items: r.items.map((p) => ({ ...p, category_name: catName(p) })),
        };
      },
    ],
    ["GET", /^\/products\/(\d+)$/, (m) => find(prods, m[1])],
    [
      "POST",
      /^\/products$/,
      (m, q, b) => {
        const p = { ...b, id: ++seq };
        prods.unshift(p);
        return p;
      },
    ],
    [
      "PUT",
      /^\/products\/(\d+)$/,
      (m, q, b) => Object.assign(find(prods, m[1]), b),
    ],
    ["DELETE", /^\/products\/(\d+)$/, (m) => del(prods, m[1])],
    ["GET", /^\/categories$/, () => cats.slice()],
    [
      "POST",
      /^\/categories$/,
      (m, q, b) => {
        const c = { id: ++seq, name: b.name };
        cats.push(c);
        return c;
      },
    ],
    ["DELETE", /^\/categories\/(\d+)$/, (m) => del(cats, m[1])],
    ["GET", /^\/reviews$/, (m, q) => page(reviews, q)],
    [
      "PATCH",
      /^\/reviews\/(\d+)$/,
      (m, q, b) => Object.assign(find(reviews, m[1]), b),
    ],
    ["DELETE", /^\/reviews\/(\d+)$/, (m) => del(reviews, m[1])],
    [
      "GET",
      /^\/users\/stats$/,
      () => ({
        total: users.length,
        active: users.filter((u) => u.active).length,
        new: users.filter(isNew).length,
      }),
    ],
    [
      "GET",
      /^\/users$/,
      (m, q) =>
        page(
          users.filter(
            (u) =>
              (!q.q || has(u.name + " " + u.email + " " + u.phone, q.q)) &&
              (
                {
                  active: (x) => x.active,
                  inactive: (x) => !x.active,
                  new: isNew,
                }[q.filter] || (() => true)
              )(u),
          ),
          q,
        ),
    ],
    ["GET", /^\/users\/(\d+)$/, (m) => find(users, m[1])],
    [
      "PATCH",
      /^\/users\/(\d+)$/,
      (m, q, b) => Object.assign(find(users, m[1]), b),
    ],
    ["DELETE", /^\/users\/(\d+)$/, (m) => del(users, m[1])],
    ["POST", /^\/users\/(\d+)\/messages$/, () => ({})],
  ];
  window.MOCK = {
    upload: (file) => wait({ url: URL.createObjectURL(file) }),
    handle(method, path, query, body) {
      for (const [mt, re, fn] of R) {
        const m = path.match(re);
        if (mt === method && m) {
          try {
            return wait(JSON.parse(JSON.stringify(fn(m, query, body))));
          } catch (e) {
            return Promise.reject(e);
          }
        }
      }
      return Promise.reject(new Error("404 " + method + " " + path));
    },
  };
})();
