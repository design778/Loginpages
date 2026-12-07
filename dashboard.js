/* ------------------------------------------------------------------
   DASHBOARD DATA: replace with values from your server.
   The "all" figures come from the original dashboard. The shorter
   periods are sample values so the filters have something to show.
------------------------------------------------------------------- */
const periods = { all: "All time", year: "This year", month: "This month", week: "This week" };

const data = {
  totals: [
    { label: "Products", value: 1684, icon: "receipt", tone: "slate" },
    { label: "Vendors", value: 5, icon: "stores", tone: "teal" },
    { label: "Orders", value: 169, icon: "award", tone: "purple" },
    { label: "Users", value: 38, icon: "group", tone: "coral" },
  ],
  orderStatus: {
    all: { Confirm: 154, Shipped: 2, Delivered: 10 },
    year: { Confirm: 154, Shipped: 2, Delivered: 10 },
    month: { Confirm: 12, Shipped: 1, Delivered: 3 },
    week: { Confirm: 4, Shipped: 1, Delivered: 1 },
  },
  revenue: [
    ["Jan", 0], ["Feb", 0], ["Mar", 0], ["Apr", 0], ["May", 0], ["Jun", 0],
    ["Jul", 0], ["Aug", 63], ["Sep", 0], ["Oct", 0], ["Nov", 0], ["Dec", 0],
  ],
  stores: {
    all: [["Test Store", 0, 0], ["test_store", 1, 0]],
    year: [["Test Store", 0, 0], ["test_store", 1, 0]],
    month: [["Test Store", 0, 0], ["test_store", 0, 0]],
    week: [["Test Store", 0, 0], ["test_store", 0, 0]],
  },
};

const statusStyle = {
  Confirm: { icon: "clipboard", tone: "teal" },
  Shipped: { icon: "box", tone: "purple" },
  Delivered: { icon: "stores", tone: "gold" },
};

const menu = [
  ["Dashboard"], ["User", "All Users", "Add User"], ["Clients", "All Clients", "Add Client"],
  ["Products", "All Products", "Add Product"], ["Reports"], ["Stores", "All Stores", "Add Store"],
  ["Orders", "All Orders", "Create Order"], ["Media"], ["Taxes"], ["Shipping"], ["Points"],
];

/* ---------- Helpers ---------- */
const $ = (selector) => document.querySelector(selector);
const number = new Intl.NumberFormat("en-IN");
const rupees = (value, decimals = 0) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: 2 })}`;
const icon = (name, className = "") => `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const slug = (text) => text.toLowerCase().replace(/\s+/g, "-");

/* ---------- Sidebar ---------- */
$(".nav").innerHTML = menu.map(([label, ...children]) => {
  const id = slug(label);
  if (!children.length) {
    return `<li><a class="nav-item" href="#/${id}" title="${label}">${icon(id)}<span>${label}</span></a></li>`;
  }
  return `<li>
    <button class="nav-item" type="button" aria-expanded="false" aria-controls="sub-${id}" title="${label}">
      ${icon(id)}<span>${label}</span>${icon("chevron", "caret")}
    </button>
    <ul class="subnav" id="sub-${id}" hidden>
      ${children.map((child) => `<li><a href="#/${id}/${slug(child)}">${child}</a></li>`).join("")}
    </ul>
  </li>`;
}).join("");

const sidebar = $(".sidebar");
const scrim = $(".scrim");
const collapseButton = $(".collapse");
const openButton = $(".open-menu");
const isNarrow = window.matchMedia("(max-width: 1023px)");

function setDrawer(open) {
  document.body.classList.toggle("drawer-open", open);
  scrim.hidden = !open;
  openButton.setAttribute("aria-expanded", String(open));
  syncMenuButton();
}

function setMini(mini) {
  document.body.classList.toggle("mini", mini);
  syncMenuButton();
}

function syncMenuButton() {
  const expanded = isNarrow.matches || !document.body.classList.contains("mini");
  const label = isNarrow.matches ? "Close menu" : `${expanded ? "Collapse" : "Expand"} menu`;
  collapseButton.setAttribute("aria-label", label);
  collapseButton.setAttribute("aria-expanded", String(expanded));
}

function closeDrawer() {
  if (!document.body.classList.contains("drawer-open")) return;
  setDrawer(false);
  openButton.focus();
}

openButton.addEventListener("click", () => { setDrawer(true); collapseButton.focus(); });
scrim.addEventListener("click", closeDrawer);
collapseButton.addEventListener("click", () => {
  if (isNarrow.matches) closeDrawer();
  else setMini(!document.body.classList.contains("mini"));
});
isNarrow.addEventListener("change", () => setDrawer(false));
syncMenuButton();

function setGroup(button, open) {
  button.setAttribute("aria-expanded", String(open));
  button.nextElementSibling.hidden = !open;
}
sidebar.querySelectorAll("button.nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    const wasMini = document.body.classList.contains("mini") && !isNarrow.matches;
    if (wasMini) setMini(false); // there is no room for a submenu while collapsed
    setGroup(button, wasMini || button.getAttribute("aria-expanded") !== "true");
  });
});

/* ---------- Pages ---------- */
function showPage() {
  const hash = window.location.hash || "#/dashboard";
  const link = [...sidebar.querySelectorAll(".nav a")].find((a) => a.getAttribute("href") === hash)
    || sidebar.querySelector('.nav a[href="#/dashboard"]');
  const title = link.textContent.trim();
  const isDashboard = title === "Dashboard";

  sidebar.querySelectorAll(".nav a").forEach((a) => a.removeAttribute("aria-current"));
  link.setAttribute("aria-current", "page");
  const parent = link.closest(".subnav");
  sidebar.querySelectorAll("button.nav-item").forEach((button) => {
    const isParent = button.nextElementSibling === parent;
    button.classList.toggle("has-current", isParent);
    if (isParent) setGroup(button, true);
  });

  $("h1").textContent = title;
  document.title = `${title} | Infiniti Rewardz`;
  $("#dashboard-view").hidden = !isDashboard;
  $("#placeholder-view").hidden = isDashboard;
  $("#placeholder-view h2").textContent = title;
  closeDrawer();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", showPage);

/* ---------- Dropdown menus ---------- */
const menuButtons = [...document.querySelectorAll("[data-menu]")];
function closeMenus(except) {
  menuButtons.filter((button) => button !== except).forEach((button) => {
    button.setAttribute("aria-expanded", "false");
    button.nextElementSibling.hidden = true;
  });
}
menuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    closeMenus(button);
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    button.nextElementSibling.hidden = !open;
  });
});
document.addEventListener("click", (event) => { if (!event.target.closest(".menu")) closeMenus(); });
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const open = menuButtons.find((button) => button.getAttribute("aria-expanded") === "true");
  if (open) { closeMenus(); open.focus(); } else closeDrawer();
});

$(".account").textContent = session.get() || "Demo account";
$(".logout").addEventListener("click", () => session.end());

/* ---------- Totals, order status, stores ---------- */
$(".stats").innerHTML = data.totals.map((item) => `
  <div class="stat tone-${item.tone}">
    <div><p>${item.label}</p><strong>${number.format(item.value)}</strong></div>
    <span class="chip">${icon(item.icon)}</span>
  </div>`).join("");

function renderStatus(period) {
  $(".statuses").innerHTML = Object.entries(data.orderStatus[period]).map(([label, value]) => `
    <div class="status tone-${statusStyle[label].tone}">
      <span class="chip">${icon(statusStyle[label].icon)}</span>
      <div><p>${label}</p><strong>${number.format(value)}</strong></div>
      ${icon(statusStyle[label].icon, "watermark")}
    </div>`).join("");
}

function renderStores(period) {
  $(".stores").innerHTML = data.stores[period].map(([name, orders, earning]) => `
    <tr><td>${escapeHtml(name)}</td><td class="num">${number.format(orders)}</td><td class="num">${rupees(earning)}</td></tr>`).join("");
}

[["#status-filter", renderStatus], ["#stores-filter", renderStores]].forEach(([selector, render]) => {
  const select = $(selector);
  select.innerHTML = Object.entries(periods).map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
  select.addEventListener("change", () => render(select.value));
  render(select.value);
});

/* ---------- Revenue chart ---------- */
const chart = $(".chart");
const plot = $(".plot");
const tooltip = $(".tooltip");
let points = [];
let activeIndex = -1;

// Round axis steps: 1, 2 or 5 times a power of ten
function axisStep(max, count = 4) {
  const raw = (max || 1) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * power).find((step) => step >= raw);
}

// A smooth line that never overshoots the real values
function smoothPath(pts) {
  const slopes = pts.slice(1).map((p, i) => (p.y - pts[i].y) / (p.x - pts[i].x));
  const tangents = pts.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return pts.slice(1).reduce((path, p, i) => {
    const q = pts[i];
    const h = (p.x - q.x) / 3;
    return `${path}C${q.x + h} ${q.y + tangents[i] * h} ${p.x - h} ${p.y - tangents[i + 1] * h} ${p.x} ${p.y}`;
  }, `M${pts[0].x} ${pts[0].y}`);
}

function drawChart() {
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width) return; // hidden
  const box = { left: 58, right: width - 18, top: 26, bottom: height - 32 };
  const values = data.revenue.map(([, value]) => value);
  const peak = Math.max(...values);
  const step = axisStep(peak);
  const top = Math.max(step, Math.ceil(peak / step) * step);
  const x = (i) => box.left + 10 + ((box.right - box.left - 20) * i) / Math.max(1, values.length - 1);
  const y = (value) => box.bottom - ((box.bottom - box.top) * value) / top;
  points = data.revenue.map(([label, value], i) => ({ label, value, x: x(i), y: y(value) }));

  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = width < 460 ? 2 : 1;
  const line = smoothPath(points);
  const last = points[points.length - 1];
  const high = points[values.indexOf(peak)];

  plot.setAttribute("viewBox", `0 0 ${width} ${height}`);
  plot.innerHTML = `
    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c9a24d" stop-opacity=".38"/><stop offset="1" stop-color="#c9a24d" stop-opacity=".02"/>
    </linearGradient></defs>
    ${ticks.map((t) => `<line class="gridline" x1="${box.left}" x2="${box.right}" y1="${y(t)}" y2="${y(t)}"/>
      <text x="${box.left - 12}" y="${y(t) + 4}" text-anchor="end">${rupees(t)}</text>`).join("")}
    ${points.map((p, i) => (i % every ? "" : `<text x="${p.x}" y="${height - 8}" text-anchor="middle">${p.label}</text>`)).join("")}
    <path class="area" d="${line}L${last.x} ${box.bottom}L${points[0].x} ${box.bottom}Z" fill="url(#area)"/>
    <path class="line" d="${line}"/>
    ${peak ? `<circle class="dot" cx="${high.x}" cy="${high.y}" r="5"/>
      <text class="peak" x="${high.x}" y="${high.y - 13}" text-anchor="middle">${rupees(peak)}</text>` : ""}
    <g class="cursor" visibility="hidden"><line y1="${box.top}" y2="${box.bottom}"/><circle class="dot" r="5"/></g>`;
  if (activeIndex >= 0) showPoint(activeIndex);
}

function showPoint(index) {
  activeIndex = Math.min(points.length - 1, Math.max(0, index));
  const p = points[activeIndex];
  const cursor = plot.querySelector(".cursor");
  cursor.setAttribute("visibility", "visible");
  cursor.querySelector("line").setAttribute("x1", p.x);
  cursor.querySelector("line").setAttribute("x2", p.x);
  cursor.querySelector("circle").setAttribute("cx", p.x);
  cursor.querySelector("circle").setAttribute("cy", p.y);

  plot.querySelector(".peak")?.setAttribute("visibility", "hidden"); // the tooltip shows the value instead
  tooltip.hidden = false;
  tooltip.innerHTML = `<strong>${rupees(p.value, 2)}</strong><span>${p.label}</span>`;
  const gap = 14;
  const fitsRight = p.x + gap + tooltip.offsetWidth < chart.clientWidth;
  tooltip.style.left = `${fitsRight ? p.x + gap : p.x - gap - tooltip.offsetWidth}px`;
  tooltip.style.top = `${Math.min(Math.max(8, p.y - tooltip.offsetHeight / 2), chart.clientHeight - tooltip.offsetHeight - 36)}px`;
}

function hidePoint() {
  activeIndex = -1;
  tooltip.hidden = true;
  plot.querySelector(".cursor")?.setAttribute("visibility", "hidden");
  plot.querySelector(".peak")?.setAttribute("visibility", "visible");
}

function pointAt(event) {
  const px = event.clientX - chart.getBoundingClientRect().left;
  const distances = points.map((p) => Math.abs(p.x - px));
  showPoint(distances.indexOf(Math.min(...distances)));
}
chart.addEventListener("pointermove", pointAt);
chart.addEventListener("pointerdown", pointAt);
chart.addEventListener("pointerleave", hidePoint);
chart.addEventListener("blur", hidePoint);
chart.addEventListener("keydown", (event) => {
  const next = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: points.length - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  showPoint(next);
});
new ResizeObserver(drawChart).observe(chart);

$(".revenue-table").innerHTML = `<table>
  <thead><tr><th scope="col">Month</th><th scope="col" class="num">Average revenue</th></tr></thead>
  <tbody>${data.revenue.map(([month, value]) => `<tr><td>${month}</td><td class="num">${rupees(value, 2)}</td></tr>`).join("")}</tbody>
</table>`;

$(".toggle-table").addEventListener("click", (event) => {
  const showTable = !chart.hidden;
  chart.hidden = showTable;
  $(".revenue-table").hidden = !showTable;
  event.currentTarget.textContent = showTable ? "View as chart" : "View as table";
  closeMenus();
});

$(".download-csv").addEventListener("click", () => {
  const csv = ["Month,Average revenue (INR)", ...data.revenue.map((row) => row.join(","))].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "average-revenue.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  closeMenus();
});

showPage();
