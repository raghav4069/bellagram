(() => {
  const root = document.documentElement;
  const key = "bellygram-theme";
  let saved = "dark";
  try { saved = localStorage.getItem(key) || "dark"; } catch (_) {}
  root.dataset.theme = saved === "light" ? "light" : "dark";
  const update = () => {
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      const light = root.dataset.theme === "light";
      button.textContent = light ? "Dark" : "Light";
      button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
      button.title = light ? "Switch to dark theme" : "Switch to light theme";
    });
  };
  document.addEventListener("DOMContentLoaded", () => {
    update();
    document.querySelectorAll(".theme-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
        try { localStorage.setItem(key, root.dataset.theme); } catch (_) {}
        update();
      });
    });
  });
})();