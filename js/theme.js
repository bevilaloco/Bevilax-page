/**
 * Tema claro/escuro, menu mobile, reveal na rolagem e parallax sutil no Hero.
 */

const THEME_STORAGE_KEY = "bevilax_theme";

export function initThemeAndMotion() {
  const html = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    html.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", theme === "light" ? "#f4f4f8" : "#07070b");
    }
  };

  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme === "light" ? "light" : "dark");

  toggleBtn?.addEventListener("click", () => {
    const current = html.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(current === "light" ? "dark" : "light");
  });

  initMobileDrawer();
  initScrollReveal();
  initHeroParallax();
}

function initMobileDrawer() {
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!menuBtn || !drawer) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  };

  menuBtn.addEventListener("click", () => {
    setOpen(drawer.hidden);
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

function initScrollReveal() {
  const targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initHeroParallax() {
  const frame = document.getElementById("hero-parallax-frame");
  if (!frame) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const onMove = (e) => {
    const rect = frame.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    frame.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
  };

  frame.addEventListener("pointermove", onMove);
  frame.addEventListener("pointerleave", () => {
    frame.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
  });
}
