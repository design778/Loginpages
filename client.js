/* ------------------------------------------------------------------
   DEMO DATA: replace with your real rewards, prices and client login.
   The demo account is checked in the browser and protects nothing.
   On a live site, your server must check logins and every redemption.
------------------------------------------------------------------- */
const demo = { email: "client@example.com", password: "Client@123", points: 12500 };

const products = [
  { id: "headphones", name: "Wireless Headphones", points: 4200, category: "Tech", wide: true, about: "Over-ear headphones with soft cushions and a padded band for long listening." },
  { id: "handbag", name: "Leather Handbag", points: 5200, category: "Style", about: "A structured handbag with twin handles and a gold-tone clasp." },
  { id: "coffee", name: "Coffee Cup Set", points: 900, category: "Home", about: "An ivory cup and saucer, finished with a fine gold rim." },
  { id: "camera", name: "Classic Camera", points: 8900, category: "Tech", about: "A retro-style camera with a tan wrap and gold-tone top." },
  { id: "watch", name: "Gold Watch", points: 7500, category: "Style", about: "A gold-tone case, a clean ivory dial and a tan strap." },
  { id: "flask", name: "Steel Flask", points: 650, category: "Travel", about: "A slim blue flask with a screw cap and carry loop." },
  { id: "giftbox", name: "Surprise Gift Box", points: 1500, category: "Gifts", about: "A wrapped box of picks, chosen for you. Open it to find out." },
  { id: "suitcase", name: "Cabin Suitcase", points: 6400, category: "Travel", wide: true, about: "A hard-shell cabin case with four wheels and a pull-up handle." },
  { id: "perfume", name: "Amber Perfume", points: 2800, category: "Style", about: "A warm amber scent in a heavy glass bottle." },
  { id: "speaker", name: "Smart Speaker", points: 3600, category: "Tech", about: "A compact speaker with a ribbed body and touch controls on top." },
  { id: "lamp", name: "Table Lamp", points: 2100, category: "Home", about: "A soft cream shade on a gold-tone stand, for a bedside or desk." },
  { id: "sunglasses", name: "Round Sunglasses", points: 1900, category: "Style", about: "Round dark lenses in a slim gold-tone frame." },
  { id: "phone", name: "Smartphone", points: 24000, category: "Tech", about: "An ivory smartphone with a triple camera and gold-tone edges." },
  { id: "giftcard", name: "Gift Card", points: 1000, category: "Gifts", about: "Let them choose. A gift card that suits anyone." },
];

const api = {
  async login({ email, password }) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    if (email.toLowerCase() !== demo.email || password !== demo.password) {
      throw new Error("Email or password is incorrect.");
    }
    return { email, points: demo.points };
  },
  async resetPassword(values) { await new Promise((resolve) => setTimeout(resolve, 700)); },
};

/* ---------- Helpers ---------- */
const $ = (selector) => document.querySelector(selector);
const format = new Intl.NumberFormat("en-IN");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const picture = (id) => `assets/products/${id}.webp`;

// Browser storage that never breaks the page when it is blocked
const store = (area, key) => ({
  get() { try { return window[area].getItem(key); } catch { return null; } },
  set(value) {
    try {
      if (value) window[area].setItem(key, value);
      else window[area].removeItem(key);
    } catch { /* storage blocked */ }
  },
});
const savedLogin = store("sessionStorage", "infinitirewardz.client"); // separate from the admin login
const savedTheme = store("localStorage", "infinitirewardz.theme");
const savedHearts = store("localStorage", "infinitirewardz.saved");

/* ---------- State ---------- */
let client = savedLogin.get() ? { email: savedLogin.get(), points: demo.points } : null;
const redeemed = new Set();
const hearts = new Set((savedHearts.get() || "").split(",").filter((id) => products.some((p) => p.id === id)));
let category = "All";
let sort = "featured";
let quickProduct = null;

/* ---------- Colour themes ---------- */
function setTheme(name) {
  const input = document.querySelector(`.themes input[value="${name}"]`) || $(".themes input");
  if (!input) return; // the picker has been removed
  input.checked = true;
  document.documentElement.dataset.theme = input.value;
  $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--deep").trim();
}
document.querySelectorAll(".themes input").forEach((input) => input.addEventListener("change", () => {
  setTheme(input.value);
  savedTheme.set(input.value);
}));
setTheme(document.documentElement.dataset.theme);

/* ---------- Catalogue ---------- */
const list = $(".products");
list.innerHTML = products.map((p) => `
  <li class="product cat-${p.category.toLowerCase()}${p.wide ? " is-wide" : ""}" data-id="${p.id}">
    <button class="well" type="button" aria-label="View ${p.name}">
      <img src="${picture(p.id)}" width="480" height="480" alt="" loading="lazy">
    </button>
    <button class="heart" type="button" aria-label="Save ${p.name}">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.500 15 3.500 8.900A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20Z"/></svg>
    </button>
    <h3>${p.name}</h3>
    <p class="price">${format.format(p.points)} points</p>
    <button class="btn redeem" type="button"></button>
  </li>`).join("");
const tiles = new Map([...list.children].map((tile) => [tile.dataset.id, tile]));

const categories = ["All", ...new Set(products.map((p) => p.category)), "Saved"];
$(".filters").innerHTML = categories.map((name) => `<button type="button" data-category="${name}">${name}</button>`).join("");

const balance = () => products.reduce((left, p) => left - (redeemed.has(p.id) ? p.points : 0), client ? client.points : 0);

// Count the points up or down to the new value
let shownBalance = 0;
let countFrame;
function showBalance(target) {
  cancelAnimationFrame(countFrame);
  const from = shownBalance;
  const start = performance.now();
  const step = (now) => {
    const t = reducedMotion.matches || from === target ? 1 : Math.min(1, Math.max(0, now - start) / 600);
    shownBalance = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
    document.querySelectorAll("[data-balance]").forEach((el) => { el.textContent = format.format(shownBalance); });
    if (t < 1) countFrame = requestAnimationFrame(step);
  };
  step(start);
}

function updateRedeem(button, product, left) {
  const isRedeemed = redeemed.has(product.id);
  const short = product.points - left;
  button.disabled = Boolean(client) && !isRedeemed && short > 0;
  button.classList.toggle("is-quiet", !client || isRedeemed);
  if (!client) button.textContent = "Log in to redeem";
  else if (isRedeemed) button.textContent = "Redeemed. Undo?";
  else button.textContent = short > 0 ? `${format.format(short)} more points needed` : "Redeem";
  button.setAttribute("aria-label", `${button.textContent}: ${product.name}`);
}

function render() {
  const left = balance();
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = (el.dataset.when === "in") !== Boolean(client); });
  if (client) resetForm.hidden = true;
  $(".account").textContent = client ? client.email : "";
  showBalance(left);

  document.querySelectorAll(".filters button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
    if (button.dataset.category === "Saved") button.textContent = hearts.size ? `Saved (${hearts.size})` : "Saved";
  });
  list.classList.toggle("show-all", category === "All" && sort === "featured");

  let visible = 0;
  products.forEach((p) => {
    const tile = tiles.get(p.id);
    const show = category === "All" || p.category === category || (category === "Saved" && hearts.has(p.id));
    visible += show ? 1 : 0;
    tile.hidden = !show;
    tile.classList.toggle("is-redeemed", redeemed.has(p.id));
    tile.querySelector(".heart").setAttribute("aria-pressed", String(hearts.has(p.id)));
    updateRedeem(tile.querySelector(".redeem"), p, left);
  });
  $(".nothing").hidden = visible > 0;

  if (quickProduct) {
    const has = redeemed.has(quickProduct.id);
    const short = quickProduct.points - left;
    updateRedeem($(".quick .redeem"), quickProduct, left);
    $(".meter span").style.setProperty("--fill", has ? 1 : Math.max(0, Math.min(1, left / quickProduct.points)));
    if (has) $(".afford p").textContent = `Redeemed. You have ${format.format(left)} points left.`;
    else if (short > 0) $(".afford p").textContent = `You have ${format.format(left)} of ${format.format(quickProduct.points)} points.`;
    else $(".afford p").textContent = `You'll have ${format.format(-short)} points left after this.`;
  }
}

function refreshList() {
  render();
  if (!reducedMotion.matches) list.animate([{ opacity: 0.2, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "ease-out" });
}

$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  category = button.dataset.category;
  refreshList();
});
$("#sort").addEventListener("change", (event) => {
  sort = event.target.value;
  const direction = { low: 1, high: -1 }[sort];
  const ordered = direction ? [...products].sort((a, b) => (a.points - b.points) * direction) : products;
  list.append(...ordered.map((p) => tiles.get(p.id)));
  refreshList();
});

let announceTimer;
function announce(message) {
  clearTimeout(announceTimer);
  $(".announce").textContent = message;
  if (message) announceTimer = setTimeout(() => announce(""), 5000);
}

function redeem(product) {
  if (!client) {
    quick.close();
    showReset(false);
    $(".card").scrollIntoView({ block: "center" });
    $("#email").focus({ preventScroll: true });
    return;
  }
  const undo = redeemed.delete(product.id);
  if (!undo) redeemed.add(product.id);
  render();
  announce(`${product.name} ${undo ? "returned" : "redeemed"}. You have ${format.format(balance())} points left.`);
}

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const product = products.find((p) => p.id === button.closest(".product").dataset.id);
  if (button.matches(".well")) openQuick(product);
  else if (button.matches(".redeem")) redeem(product);
  else {
    if (!hearts.delete(product.id)) hearts.add(product.id);
    savedHearts.set([...hearts].join(","));
    render();
    if (button.closest(".product").hidden) $('.filters [data-category="Saved"]').focus();
  }
});

// Tiles lean towards the mouse
list.addEventListener("pointermove", (event) => {
  const tile = event.target.closest(".product");
  if (!tile || !finePointer.matches || reducedMotion.matches) return;
  const box = tile.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  const lean = tile.offsetWidth > 400 ? 3 : 6;
  tile.style.setProperty("--ry", `${(x - 0.5) * lean}deg`);
  tile.style.setProperty("--rx", `${(0.5 - y) * lean}deg`);
  tile.style.setProperty("--mx", `${x * 100}%`);
  tile.style.setProperty("--my", `${y * 100}%`);
});
tiles.forEach((tile) => tile.addEventListener("pointerleave", () => {
  ["--rx", "--ry", "--mx", "--my"].forEach((name) => tile.style.removeProperty(name));
}));

/* ---------- Quick view ---------- */
const quick = $(".quick");
function openQuick(product) {
  quickProduct = product;
  $("#quick-name").textContent = product.name;
  $(".quick-price").textContent = `${format.format(product.points)} points`;
  $(".quick-about").textContent = product.about;
  $(".quick-well img").src = picture(product.id);
  $(".quick-well").className = `quick-well cat-${product.category.toLowerCase()}`;
  render();
  quick.showModal();
}
$(".quick-close").addEventListener("click", () => quick.close());
$(".quick .redeem").addEventListener("click", () => redeem(quickProduct));
quick.addEventListener("click", (event) => { // a click outside the box
  if (event.target !== quick) return;
  const box = quick.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  if (!inside) quick.close();
});

/* ---------- Login and password reset ---------- */
const loginForm = $("#login");
const resetForm = $("#reset");

function setError(input, message) {
  $(`#${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}
function check(input) {
  const value = input.value.trim();
  let message = "";
  if (input.name === "password") message = input.value ? "" : "Enter your password.";
  else if (!value) message = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter a valid email, like name@example.com.";
  setError(input, message);
  return !message;
}
function setStatus(form, message, isError = false) {
  const status = form.querySelector(".status");
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}
function showReset(show) {
  loginForm.hidden = show;
  resetForm.hidden = !show;
  [loginForm, resetForm].forEach((form) => {
    setStatus(form, "");
    form.querySelectorAll("input").forEach((input) => setError(input, ""));
  });
}

function connect(form, action) {
  const submit = form.querySelector("[type=submit]");
  const inputs = [...form.querySelectorAll("input")];
  inputs.forEach((input) => input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") check(input);
  }));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus(form, "");
    const invalid = inputs.filter((input) => !check(input));
    if (invalid.length) { invalid[0].focus(); return; }
    const others = form.querySelectorAll(".link");
    const label = submit.textContent;
    submit.disabled = true;
    submit.classList.add("is-busy");
    submit.textContent = "Please wait…";
    others.forEach((button) => { button.disabled = true; });
    try {
      await action();
    } catch (error) {
      setStatus(form, error.message || "Something went wrong. Please try again.", true);
    } finally {
      submit.disabled = false;
      submit.classList.remove("is-busy");
      submit.textContent = label;
      others.forEach((button) => { button.disabled = false; });
    }
  });
}

connect(loginForm, async () => {
  client = await api.login({ email: $("#email").value.trim(), password: $("#password").value });
  savedLogin.set(client.email);
  loginForm.reset();
  render();
  $(".welcome").focus({ preventScroll: true });
});
connect(resetForm, async () => {
  await api.resetPassword({ email: $("#reset-email").value.trim() });
  setStatus(resetForm, "If that email has an account, a reset link is on its way.");
});

$("#use-demo").addEventListener("click", () => {
  $("#email").value = demo.email;
  $("#password").value = demo.password;
  loginForm.querySelectorAll("input").forEach(check);
  setStatus(loginForm, "");
  loginForm.querySelector("[type=submit]").focus();
});
$("#forgot").addEventListener("click", () => {
  $("#reset-email").value = $("#email").value;
  showReset(true);
  $("#reset-email").focus();
});
$("#back").addEventListener("click", () => { showReset(false); $("#email").focus(); });
$("#logout").addEventListener("click", () => {
  client = null;
  redeemed.clear();
  savedLogin.set("");
  announce("");
  render();
  $("#email").focus();
});
$(".show").addEventListener("click", (event) => {
  const input = $("#password");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  event.currentTarget.setAttribute("aria-pressed", String(show));
});

/* ---------- The infinity ribbon ---------- */
const stage = $(".stage");
const orbit = $(".orbit");
const LAP_SECONDS = 80;
const STEPS = 720;
// An odd number of rewards keeps two from meeting exactly where the ribbon crosses
const riding = products.length % 2 ? products : products.filter((p) => p.id !== "lamp").slice(0, products.length - 1);
$(".riders").innerHTML = riding.map((p) => `
  <button class="rider" type="button" tabindex="-1" data-id="${p.id}">
    <img src="${picture(p.id)}" width="480" height="480" alt="" draggable="false"><span>${p.name}</span>
  </button>`).join("");
const riders = [...document.querySelectorAll(".rider")];
let path = []; // points spaced evenly along the curve, so every reward moves at the same speed
let pathLength = 1;
let lap = 0;
let glide = 0; // extra speed left over after a drag, in laps per millisecond
let lastTime = 0;
let hovering = false;
let onScreen = true;
let paused = reducedMotion.matches;
let drag = null;

const wrap = (value) => ((value % 1) + 1) % 1;

function measure() {
  const width = orbit.clientWidth;
  const height = orbit.clientHeight;
  if (!width) return;
  const wide = window.matchMedia("(min-width: 1000px)").matches;
  const size = wide ? Math.min(150, width * 0.088, height * 0.225) : Math.min(104, width * 0.145);
  const a = Math.min(width / 2 - size * 0.62, 800);
  const b = Math.min(height / 2 - size * 0.66, a * 0.5);
  const at = (u) => ({ x: width / 2 + a * Math.cos(u), y: height / 2 + b * Math.sin(2 * u) });

  const raw = Array.from({ length: STEPS + 1 }, (_, i) => at((i / STEPS) * Math.PI * 2));
  const lengths = [0];
  raw.slice(1).forEach((p, i) => lengths.push(lengths[i] + Math.hypot(p.x - raw[i].x, p.y - raw[i].y)));
  pathLength = lengths[STEPS];
  let k = 0;
  path = Array.from({ length: STEPS }, (_, i) => {
    const target = (i / STEPS) * pathLength;
    while (lengths[k + 1] < target) k += 1;
    const t = (target - lengths[k]) / (lengths[k + 1] - lengths[k]);
    return { x: raw[k].x + (raw[k + 1].x - raw[k].x) * t, y: raw[k].y + (raw[k + 1].y - raw[k].y) * t };
  });

  orbit.style.setProperty("--size", `${size}px`);
  orbit.style.setProperty("--band", `${Math.max(7, size * 0.15)}px`);
  orbit.style.setProperty("--lobe", `${Math.max(a * 0.64, 192 + (a - 192) * 0.42)}px`);
  const d = `M${raw.slice(0, -1).filter((_, i) => i % 3 === 0).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}Z`;
  document.querySelectorAll(".track path").forEach((line) => {
    line.setAttribute("d", d);
    line.setAttribute("pathLength", "100");
  });
  place();
}

function pointOn(share) {
  const position = wrap(share) * STEPS;
  const from = path[Math.floor(position) % STEPS];
  const to = path[(Math.floor(position) + 1) % STEPS];
  const t = position % 1;
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}
function place() {
  riders.forEach((rider, i) => {
    const p = pointOn(i / riders.length + lap);
    rider.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  });
}

function tick(time) {
  const elapsed = Math.min(time - lastTime, 100); // no jump after switching tabs
  lastTime = time;
  if (onScreen && !drag) {
    const cruise = paused || hovering ? 0 : 1 / (LAP_SECONDS * 1000);
    if (cruise || glide) {
      lap = wrap(lap + (cruise + glide) * elapsed);
      glide = Math.abs(glide) < 1e-7 ? 0 : glide * 0.95 ** (elapsed / 16);
      place();
    }
  }
  requestAnimationFrame(tick);
}

function syncMotion() {
  $(".motion").textContent = paused ? "Play motion" : "Pause motion";
  stage.classList.toggle("is-still", paused || !onScreen);
}
function setPaused(value) { paused = value; glide = 0; syncMotion(); }
$(".motion").addEventListener("click", () => setPaused(!paused));
reducedMotion.addEventListener("change", () => setPaused(reducedMotion.matches));

$(".riders").addEventListener("pointerover", (event) => { hovering = event.pointerType === "mouse"; });
$(".riders").addEventListener("pointerout", () => { hovering = false; });

// Drag anywhere near the ribbon to spin it. The reward under the pointer follows along.
let dragged = false;
orbit.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  dragged = false;
  glide = 0;
  const box = orbit.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  const distances = path.map((p) => Math.hypot(p.x - x, p.y - y));
  drag = { id: event.pointerId, share: distances.indexOf(Math.min(...distances)) / STEPS, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, time: event.timeStamp, speed: 0 };
});
window.addEventListener("pointermove", (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  if (!dragged) {
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
    dragged = true;
    orbit.classList.add("is-dragging");
  }
  const before = pointOn(drag.share - 0.002);
  const after = pointOn(drag.share + 0.002);
  const span = Math.hypot(after.x - before.x, after.y - before.y) || 1;
  const along = ((event.clientX - drag.x) * (after.x - before.x) + (event.clientY - drag.y) * (after.y - before.y)) / span;
  const share = along / pathLength;
  const elapsed = Math.max(1, event.timeStamp - drag.time);
  drag.speed = drag.speed * 0.6 + (share / elapsed) * 0.4;
  drag.share += share;
  lap = wrap(lap + share);
  Object.assign(drag, { x: event.clientX, y: event.clientY, time: event.timeStamp });
  place();
});
function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const resting = event.timeStamp - drag.time > 80;
  glide = dragged && !resting && !reducedMotion.matches ? Math.max(-0.0004, Math.min(0.0004, drag.speed)) : 0;
  drag = null;
  orbit.classList.remove("is-dragging");
}
window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);
$(".riders").addEventListener("click", (event) => {
  const rider = event.target.closest(".rider");
  if (rider && !dragged) openQuick(products.find((p) => p.id === rider.dataset.id));
});

// Light follows the mouse, and the rewards drift slightly against it
const spotlight = $(".spotlight");
stage.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || reducedMotion.matches || paused) return;
  const box = stage.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  spotlight.style.opacity = 1;
  spotlight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  document.querySelectorAll(".lobe").forEach((el) => { el.style.translate = `${(x / box.width - 0.5) * -22}px ${(y / box.height - 0.5) * -22}px`; });
});
stage.addEventListener("pointerleave", () => { spotlight.style.opacity = 0; });

/* ---------- Start ---------- */
new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncMotion(); }).observe(orbit);
new ResizeObserver(measure).observe(orbit);
render();
measure();
syncMotion();
requestAnimationFrame(tick);
document.querySelectorAll(".card [type=submit]").forEach((button) => { button.disabled = false; }); // ready
