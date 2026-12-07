/* ------------------------------------------------------------------
   CONNECT YOUR BACKEND HERE
   Each function receives the form values. Return (or resolve) to signal
   success; throw new Error("message") to show that message to the user.

   Example:
     async login({ email, password, remember }) {
       const res = await fetch("/api/login", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ email, password, remember }),
       });
       if (!res.ok) throw new Error("Email or password is incorrect.");
       window.location.href = "/dashboard";
     }
------------------------------------------------------------------- */
const demoDelay = () => new Promise((resolve) => setTimeout(resolve, 800));

// Demo account. Delete this when you connect your server: anyone can read it here.
const demo = { email: "demo@example.com", password: "Demo@123", mobile: "9876543210", code: "123456" };

const api = {
  async login({ email, password }) {
    await demoDelay();
    if (email.toLowerCase() !== demo.email || password !== demo.password) {
      throw new Error("Email or password is incorrect.");
    }
  },
  async sendCode(values) { await demoDelay(); },
  async verifyCode({ code }) {
    await demoDelay();
    if (code !== demo.code) throw new Error("That code is incorrect.");
  },
  async resetPassword(values) { await demoDelay(); },
};

/* ---------- Validation: each rule returns an error message or "" ---------- */
const rules = {
  email(value) {
    if (!value) return "Enter your email address.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email, like name@example.com.";
  },
  password: (value) => (value ? "" : "Enter your password."),
  mobile(value) {
    if (!value) return "Enter your mobile number.";
    const digits = value.replace(/\D/g, "");
    const valid = /^\+?[\d\s().-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    return valid ? "" : "Enter a valid mobile number with at least 10 digits.";
  },
  code: (value) => (/^\d{6}$/.test(value) ? "" : "Enter the 6-digit code."),
};

const views = [...document.querySelectorAll(".view")];
const viewNamed = (name) => views.find((view) => view.dataset.view === name);
const fieldsOf = (form) => [...form.querySelectorAll(".control input")];

function valueOf(input) {
  return input.name === "password" ? input.value : input.value.trim();
}

function validate(input) {
  const message = rules[input.name](valueOf(input));
  document.getElementById(`${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function setStatus(form, message, isError = false) {
  const status = form.querySelector(".status");
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function showView(name) {
  views.forEach((view) => {
    view.hidden = view.dataset.view !== name;
    setStatus(view, "");
    fieldsOf(view).forEach((input) => {
      input.removeAttribute("aria-invalid");
      document.getElementById(`${input.id}-error`).textContent = "";
    });
  });
  fieldsOf(viewNamed(name))[0].focus();
}

/* ---------- Remember me: stores the email only, never the password ---------- */
const REMEMBER_KEY = "infinitirewardz.email";
const storage = {
  get() { try { return localStorage.getItem(REMEMBER_KEY); } catch { return null; } },
  set(email) {
    try {
      if (email) localStorage.setItem(REMEMBER_KEY, email);
      else localStorage.removeItem(REMEMBER_KEY);
    } catch { /* storage is blocked; logging in still works */ }
  },
};

const loginForm = viewNamed("login");
const savedEmail = storage.get();
if (savedEmail) {
  loginForm.elements.email.value = savedEmail;
  loginForm.elements.remember.checked = true;
}

/* ---------- What each form does when submitted ---------- */
const actions = {
  async login(form) {
    const values = {
      email: valueOf(form.elements.email),
      password: form.elements.password.value,
      remember: form.elements.remember.checked,
    };
    await api.login(values);
    storage.set(values.remember ? values.email : "");
    form.elements.password.value = "";
    setStatus(form, "You're logged in. Opening your dashboard…");
    session.start(values.email);
  },
  async mobile(form) {
    const mobile = valueOf(form.elements.mobile);
    await api.sendCode({ mobile });
    document.querySelector(".sent-to").textContent = mobile;
    viewNamed("code").reset();
    showView("code");
  },
  async code(form) {
    const mobile = valueOf(viewNamed("mobile").elements.mobile);
    await api.verifyCode({ mobile, code: valueOf(form.elements.code) });
    setStatus(form, "You're logged in. Opening your dashboard…");
    session.start(mobile);
  },
  async forgot(form) {
    await api.resetPassword({ email: valueOf(form.elements.email) });
    setStatus(form, "If that email has an account, a reset link is on its way.");
  },
};

views.forEach((form) => {
  const submit = form.querySelector("[type=submit]");

  fieldsOf(form).forEach((input) => {
    // Once a field has been flagged, update its message while the user fixes it
    input.addEventListener("input", () => {
      if (input.name === "code") input.value = input.value.replace(/\D/g, "");
      if (input.getAttribute("aria-invalid") === "true") validate(input);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    setStatus(form, "");

    const invalid = fieldsOf(form).filter((input) => !validate(input));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const otherButtons = form.querySelectorAll("[data-go]");
    submit.disabled = true;
    submit.classList.add("is-busy");
    otherButtons.forEach((button) => { button.disabled = true; });
    try {
      await actions[form.dataset.view](form);
    } catch (error) {
      setStatus(form, error.message || "Something went wrong. Please try again.", true);
    } finally {
      submit.disabled = false;
      submit.classList.remove("is-busy");
      otherButtons.forEach((button) => { button.disabled = false; });
    }
  });
});

/* ---------- Switching views and showing the password ---------- */
document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.go === "forgot") {
      viewNamed("forgot").elements.email.value = loginForm.elements.email.value;
    }
    showView(button.dataset.go);
  });
});

/* ---------- Demo buttons: fill in the demo details ---------- */
document.querySelectorAll("[data-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    const form = button.closest("form");
    fieldsOf(form).forEach((input) => {
      input.value = demo[input.name];
      validate(input);
    });
    setStatus(form, "");
    form.querySelector("[type=submit]").focus();
  });
});

const reveal = document.querySelector(".reveal");
reveal.addEventListener("click", () => {
  const input = loginForm.elements.password;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  reveal.setAttribute("aria-pressed", String(show));
});

/* ---------- Everything is ready: turn the submit buttons on ---------- */
if (typeof session !== "undefined") {
  document.querySelectorAll(".view [type=submit]").forEach((button) => { button.disabled = false; });
}

/* ---------- Background: a ribbon of fine lines echoing the logo ---------- */
(function drawRibbon() {
  const svg = document.querySelector(".ribbon");
  const from = [-60, 690, 330, 900, 560, 640, 800, 330, 1180, 60, 1280, 250];
  const to = [-60, 800, 420, 760, 860, 690, 960, 560, 1080, -40, 1280, 60];
  const count = 26;
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const p = from.map((start, k) => (start + (to[k] - start) * t).toFixed(1));
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${p[0]} ${p[1]}C${p.slice(2, 8).join(" ")}S${p.slice(8).join(" ")}`);
    path.setAttribute("opacity", (0.14 + 0.3 * t).toFixed(2));
    svg.append(path);
  }
}());
