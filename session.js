/* DEMO SESSION ONLY. This runs in the browser, so it does not protect anything.
   On a live site, your server must check the login on every request. */
const session = {
  KEY: "infinitirewardz.session",

  get() { try { return sessionStorage.getItem(this.KEY); } catch { return null; } },

  start(account) {
    try { sessionStorage.setItem(this.KEY, account); } catch { /* the link below still carries it */ }
    // Some browsers don't share storage between local files, so pass the account along too
    window.location.href = `dashboard.html#session=${encodeURIComponent(account)}`;
  },

  end() {
    try { sessionStorage.removeItem(this.KEY); } catch { /* nothing stored */ }
    window.location.replace("index.html");
  },

  // Called by the dashboard before it shows anything
  require() {
    const passed = window.location.hash.match(/^#session=(.+)$/);
    if (passed) {
      try { sessionStorage.setItem(this.KEY, decodeURIComponent(passed[1])); } catch { /* storage blocked */ }
      window.history.replaceState(null, "", "#/dashboard");
    }
    if (!passed && !this.get()) window.location.replace("index.html");
    // Pressing Back after logging out must not bring the dashboard back
    window.addEventListener("pageshow", (event) => {
      if (event.persisted && !this.get()) window.location.replace("index.html");
    });
  },
};
