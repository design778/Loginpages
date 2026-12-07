/* ------------------------------------------------------------------
   DEMO DATA: replace with your real rewards, prices and client login.
   The demo account is checked in the browser and protects nothing.
   On a live site, your server must check logins and every redemption.
------------------------------------------------------------------- */
const demo = { email: "client@example.com", password: "Client@123", points: 12500 };

const products = [
  { id: "headphones", name: "Wireless Headphones", points: 4200, category: "Tech", wide: true },
  { id: "handbag", name: "Leather Handbag", points: 5200, category: "Style" },
  { id: "coffee", name: "Coffee Cup Set", points: 900, category: "Home" },
  { id: "camera", name: "Classic Camera", points: 8900, category: "Tech" },
  { id: "watch", name: "Gold Watch", points: 7500, category: "Style" },
  { id: "flask", name: "Steel Flask", points: 650, category: "Travel" },
  { id: "giftbox", name: "Surprise Gift Box", points: 1500, category: "Gifts" },
  { id: "suitcase", name: "Cabin Suitcase", points: 6400, category: "Travel", wide: true },
  { id: "perfume", name: "Amber Perfume", points: 2800, category: "Style" },
  { id: "speaker", name: "Smart Speaker", points: 3600, category: "Tech" },
  { id: "lamp", name: "Table Lamp", points: 2100, category: "Home" },
  { id: "sunglasses", name: "Round Sunglasses", points: 1900, category: "Style" },
  { id: "phone", name: "Smartphone", points: 24000, category: "Tech" },
  { id: "giftcard", name: "Gift Card", points: 1000, category: "Gifts" },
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

const $ = (selector) => document.querySelector(selector);
const format = new Intl.NumberFormat("en-IN");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Client session: separate from the admin dashboard login ---------- */
const SESSION_KEY = "infinitirewardz.client";
const saved = {
  get() { try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; } },
  set(email) {
    try {
      if (email) sessionStorage.setItem(SESSION_KEY, email);
      else sessionStorage.removeItem(SESSION_KEY);
    } catch { /* storage blocked: the login lasts until the page is reloaded */ }
  },
};

const savedEmail = saved.get();
let client = savedEmail ? { email: savedEmail, points: demo.points } : null;
const redeemed = new Set();
let category = "All";

/* ---------- Catalogue ---------- */
const list = $(".products");
list.innerHTML = products.map((p) => `
  <li class="product cat-${p.category.toLowerCase()}${p.wide ? " is-wide" : ""}" id="reward-${p.id}">
    <img src="assets/products/${p.id}.webp" width="480" height="480" alt="" loading="lazy">
    <h3>${p.name}</h3>
    <p class="price">${format.format(p.points)} points</p>
    <button type="button" data-id="${p.id}"></button>
  </li>`).join("");

const categories = ["All", ...new Set(products.map((p) => p.category))];
$(".filters").innerHTML = categories.map((name) => `<button type="button" data-category="${name}">${name}</button>`).join("");

const balance = () => products.reduce((left, p) => left - (redeemed.has(p.id) ? p.points : 0), client ? client.points : 0);

function render() {
  const left = balance();
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = (el.dataset.when === "in") !== Boolean(client); });
  document.querySelectorAll("[data-balance]").forEach((el) => { el.textContent = format.format(left); });
  $(".account").textContent = client ? client.email : "";

  document.querySelectorAll(".filters button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  });
  list.classList.toggle("show-all", category === "All");

  products.forEach((p) => {
    const tile = $(`#reward-${p.id}`);
    const button = tile.querySelector("button");
    const isRedeemed = redeemed.has(p.id);
    const short = p.points - left;
    tile.hidden = category !== "All" && p.category !== category;
    tile.classList.toggle("is-redeemed", isRedeemed);
    button.disabled = Boolean(client) && !isRedeemed && short > 0;
    if (!client) button.textContent = "Log in to redeem";
    else if (isRedeemed) button.textContent = "Redeemed. Undo?";
    else button.textContent = short > 0 ? `${format.format(short)} more points needed` : "Redeem";
    button.setAttribute("aria-label", `${button.textContent}: ${p.name}`);
  });
}

$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  category = button.dataset.category;
  render();
});

let announceTimer;
function announce(message) {
  clearTimeout(announceTimer);
  $(".announce").textContent = message;
  if (message) announceTimer = setTimeout(() => announce(""), 5000);
}

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const product = products.find((p) => p.id === button.dataset.id);
  if (!client) {
    showReset(false);
    $(".card").scrollIntoView({ block: "center" });
    $("#email").focus({ preventScroll: true });
    return;
  }
  const undo = redeemed.delete(product.id);
  if (!undo) redeemed.add(product.id);
  render();
  announce(`${product.name} ${undo ? "returned" : "redeemed"}. You have ${format.format(balance())} points left.`);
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
  submit.disabled = false; // ready
}

connect(loginForm, async () => {
  client = await api.login({ email: $("#email").value.trim(), password: $("#password").value });
  saved.set(client.email);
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
  saved.set("");
  announce("");
  render();
  $("#email").focus();
});
$(".show").addEventListener("click", (event) => {
  const input = $("#password");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  event.currentTarget.textContent = show ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-pressed", String(show));
});

/* ---------- The infinity path ---------- */
const orbit = $(".orbit");
const LAP_SECONDS = 80;
// An odd number of rewards means two never meet where the path crosses
const riding = products.length % 2 ? products : products.filter((p) => p.id !== "speaker").slice(0, products.length - 1);
$(".riders").innerHTML = riding.map((p) => `
  <button class="rider" type="button" tabindex="-1" data-id="${p.id}">
    <img src="assets/products/${p.id}.webp" width="480" height="480" alt="" draggable="false"><span>${p.name}</span>
  </button>`).join("");
const riders = [...document.querySelectorAll(".rider")];
let path = []; // points spaced evenly along the curve, so every reward moves at the same speed
let lap = 0;
let lastTime = 0;
let hovering = false;
let onScreen = true;
let paused = reducedMotion.matches;

function measure() {
  const width = orbit.clientWidth;
  const height = orbit.clientHeight;
  const wide = window.matchMedia("(min-width: 1000px)").matches;
  const size = wide ? Math.min(150, width * 0.088, height * 0.225) : Math.min(104, width * 0.155);
  const a = Math.min(width / 2 - size * 0.62, 800);
  const b = Math.min(height / 2 - size * 0.62, a * 0.5);
  const at = (u) => ({ x: width / 2 + a * Math.cos(u), y: height / 2 + b * Math.sin(2 * u) });

  const raw = Array.from({ length: 721 }, (_, i) => at((i / 720) * Math.PI * 2));
  const lengths = [0];
  raw.slice(1).forEach((p, i) => lengths.push(lengths[i] + Math.hypot(p.x - raw[i].x, p.y - raw[i].y)));
  const total = lengths[720];
  let k = 0;
  path = Array.from({ length: 720 }, (_, i) => {
    const target = (i / 720) * total;
    while (lengths[k + 1] < target) k += 1;
    const t = (target - lengths[k]) / (lengths[k + 1] - lengths[k]);
    return { x: raw[k].x + (raw[k + 1].x - raw[k].x) * t, y: raw[k].y + (raw[k + 1].y - raw[k].y) * t };
  });

  orbit.style.setProperty("--size", `${size}px`);
  orbit.style.setProperty("--lobe", `${Math.max(a * 0.64, 192 + (a - 192) * 0.42)}px`);
  const d = `M${raw.filter((_, i) => i % 4 === 0).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}Z`;
  document.querySelectorAll(".track path").forEach((line) => line.setAttribute("d", d));
  place();
}

function place() {
  riders.forEach((rider, i) => {
    const position = (((i / riders.length) + lap) % 1) * path.length;
    const from = path[Math.floor(position) % path.length];
    const to = path[(Math.floor(position) + 1) % path.length];
    const t = position % 1;
    rider.style.transform = `translate3d(${from.x + (to.x - from.x) * t}px, ${from.y + (to.y - from.y) * t}px, 0)`;
  });
}

function tick(time) {
  const elapsed = Math.min(time - lastTime, 100); // no jump after switching tabs
  lastTime = time;
  if (!paused && !hovering && onScreen) {
    lap = (lap + elapsed / 1000 / LAP_SECONDS) % 1;
    place();
  }
  requestAnimationFrame(tick);
}

function setPaused(value) {
  paused = value;
  $(".motion").textContent = paused ? "Play motion" : "Pause motion";
}
$(".motion").addEventListener("click", () => setPaused(!paused));
reducedMotion.addEventListener("change", () => setPaused(reducedMotion.matches));

$(".riders").addEventListener("pointerover", (event) => { hovering = event.pointerType === "mouse"; });
$(".riders").addEventListener("pointerout", () => { hovering = false; });
$(".riders").addEventListener("click", (event) => {
  const rider = event.target.closest(".rider");
  if (!rider) return;
  category = "All";
  render();
  const tile = $(`#reward-${rider.dataset.id}`);
  tile.scrollIntoView({ block: "center" });
  tile.classList.remove("is-found");
  void tile.offsetWidth; // restart the highlight
  tile.classList.add("is-found");
});

new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(orbit);
new ResizeObserver(measure).observe(orbit);
setPaused(paused);
render();
measure();
requestAnimationFrame(tick);
