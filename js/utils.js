(function (global) {
  const RBUtils = {
    uid() {
      return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    },

    formatDate(ts) {
      const d = new Date(ts);
      const y = d.getFullYear();
      const m = `${d.getMonth() + 1}`.padStart(2, "0");
      const day = `${d.getDate()}`.padStart(2, "0");
      const hh = `${d.getHours()}`.padStart(2, "0");
      const mm = `${d.getMinutes()}`.padStart(2, "0");
      return `${y}-${m}-${day} ${hh}:${mm}`;
    },

    formatDay(ts) {
      const d = new Date(ts);
      return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
    },

    escapeHtml(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    },

    toast(msg, ms = 2600) {
      let el = document.getElementById("rb-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "rb-toast";
        el.className = "toast";
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add("toast--show");
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove("toast--show"), ms);
    },

    parsePassedDate(str) {
      const t = Date.parse(str);
      return Number.isNaN(t) ? Date.now() : t;
    },
  };

  global.RBUtils = RBUtils;
})(typeof window !== "undefined" ? window : globalThis);
