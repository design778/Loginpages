/* Day and night theme for the admin pages (index.html and dashboard.html).
   Loaded in the <head>, so the chosen theme is in place before the page is drawn. */
(function adminTheme() {
  const KEY = "infinitirewardz.admin-theme"; // separate from the client page colours
  const root = document.documentElement;

  function saved() { try { return localStorage.getItem(KEY); } catch { return null; } }
  function save(theme) { try { localStorage.setItem(KEY, theme); } catch { /* storage blocked: lasts until the page closes */ } }

  root.dataset.theme = saved() === "night" ? "night" : "day";

  // Elements with data-night swap that value in: the logo picture and the browser bar colour
  function sync() {
    const night = root.dataset.theme === "night";
    document.querySelectorAll("[data-night]").forEach((el) => {
      const attribute = el.tagName === "META" ? "content" : "src";
      el.dataset.day = el.dataset.day || el.getAttribute(attribute);
      el.setAttribute(attribute, night ? el.dataset.night : el.dataset.day);
    });
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      const label = night ? "Day mode" : "Night mode";
      const text = button.querySelector("span");
      button.title = label;
      if (text) text.textContent = label;
      else button.setAttribute("aria-label", label);
    });
  }

  function apply(theme) { root.dataset.theme = theme; sync(); }

  document.addEventListener("DOMContentLoaded", () => {
    sync();
    document.querySelectorAll(".theme-toggle").forEach((button) => button.addEventListener("click", () => {
      const theme = root.dataset.theme === "night" ? "day" : "night";
      save(theme);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.startViewTransition && !still) document.startViewTransition(() => apply(theme)); // soft fade
      else apply(theme);
    }));
  });

  // Keep other open admin tabs, and pages reopened with the Back button, in step
  const refresh = () => apply(saved() === "night" ? "night" : "day");
  window.addEventListener("storage", (event) => { if (event.key === KEY) refresh(); });
  window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
}());
