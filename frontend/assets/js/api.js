(function () {
  const TOKEN_KEY = "ksitm_token";
  const USER_KEY = "ksitm_user";

  function inPagesDir() {
    const p = (window.location.pathname || "").replace(/\\/g, "/");
    return /\/pages(\/|$)/.test(p);
  }

  /** Works for both http:// (absolute from site root) and file:// (relative). */
  function resolvePath(abs) {
    const key = abs.startsWith("/") ? abs.slice(1) : abs;
    if (window.location.protocol === "file:") {
      if (inPagesDir()) {
        if (key.startsWith("pages/")) return key.slice(6);
        return "../" + key;
      }
      return key;
    }
    return "/" + key;
  }

  function apiUrl(path) {
    const p = path.startsWith("/") ? path : "/" + path;
    return p;
  }

  window.KSITM = {
    TOKEN_KEY,
    USER_KEY,
    resolvePath,

    getToken() {
      return localStorage.getItem(TOKEN_KEY);
    },

    setSession(token, user) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    clearSession() {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },

    getUser() {
      try {
        return JSON.parse(localStorage.getItem(USER_KEY) || "null");
      } catch {
        return null;
      }
    },

    authHeaders(json = true) {
      const h = { Authorization: "Bearer " + this.getToken() };
      if (json) h["Content-Type"] = "application/json";
      return h;
    },

    async fetchJson(url, options = {}) {
      const full = url.startsWith("http") ? url : apiUrl(url);
      const res = await fetch(full, options);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || res.statusText || "Request failed");
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },

    guardPage(allowedRoles, loginPath) {
      const lp = loginPath || resolvePath("/pages/login.html");
      const u = this.getUser();
      const t = this.getToken();
      if (!t || !u) {
        window.location.href = lp;
        return null;
      }
      if (allowedRoles && !allowedRoles.includes(u.role)) {
        window.location.href = this.dashboardForRole(u.role);
        return null;
      }
      return u;
    },

    dashboardForRole(role) {
      if (role === "system_admin") return resolvePath("/pages/dashboard-system.html");
      if (role === "academic_admin") return resolvePath("/pages/dashboard-academic.html");
      return resolvePath("/pages/dashboard-lecturer.html");
    },

    logout() {
      this.clearSession();
      window.location.href = resolvePath("/pages/login.html");
    },

    riskClass(label) {
      if (!label) return "risk-safe";
      const L = String(label).toUpperCase();
      if (L.includes("HIGH")) return "risk-high";
      if (L.includes("AT-RISK") || L === "AT-RISK") return "risk-at";
      return "risk-safe";
    },

    injectTopNav(active, role) {
      const el = document.getElementById("top-nav");
      if (!el) return;
      const u = this.getUser();
      const r = role || u?.role;
      const links = [];

      if (r === "lecturer") {
        links.push(
          ["Lecturer hub", "/pages/dashboard-lecturer.html"],
          ["Student analytics", "/pages/student-analytics.html"],
          ["Risk alerts", "/pages/risk-alerts.html"],
          ["Reports", "/pages/reports.html"]
        );
      } else if (r === "academic_admin") {
        links.push(
          ["Academic hub", "/pages/dashboard-academic.html"],
          ["Student analytics", "/pages/student-analytics.html"],
          ["Risk alerts", "/pages/risk-alerts.html"],
          ["Reports", "/pages/reports.html"],
          ["Data upload", "/pages/upload.html"]
        );
      } else if (r === "system_admin") {
        links.push(
          ["System hub", "/pages/dashboard-system.html"],
          ["Users", "/pages/users.html"],
          ["Settings", "/pages/settings.html"],
          ["Upload", "/pages/upload.html"],
          ["Reports", "/pages/reports.html"]
        );
      }

      el.innerHTML = `
        <header class="glass border-b border-violet-200/60 sticky top-0 z-50">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <a href="${resolvePath("/index.html")}" class="flex items-center gap-3 group">
              <span class="h-10 w-10 rounded-xl flex items-center justify-center font-display font-bold ksitm-logo-badge group-hover:scale-[1.02] transition">K</span>
              <div>
                <p class="font-display text-lg font-semibold text-white leading-tight">KSITM Analytics</p>
                <p class="text-xs text-slate-400">Smart learning intelligence</p>
              </div>
            </a>
            <nav class="flex flex-wrap items-center gap-4 lg:gap-6">
              ${links
                .map(
                  ([label, href]) =>
                    `<a href="${resolvePath(href)}" class="nav-link${active === label ? " active" : ""}">${label}</a>`
                )
                .join("")}
            </nav>
            <div class="flex items-center gap-3">
              <span class="text-xs text-slate-500 hidden sm:inline">${u?.name || ""}</span>
              <button type="button" onclick="KSITM.logout()" class="text-sm text-violet-900 font-medium border border-violet-200 rounded-lg px-3 py-1.5 hover:bg-violet-50 transition">Sign out</button>
            </div>
          </div>
        </header>`;
    },
  };
})();
