/**
 * Animações leves: barra de rolagem, header compacto, brilho nos cards
 * e entrada em sequência dos itens das grades.
 */
export function initMotion() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  const header = document.getElementById("site-header");

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--scroll", max > 0 ? (scrollY / max).toFixed(4) : 0);
      header?.classList.toggle("is-scrolled", scrollY > 40);
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (reduced) return;

  // Brilho que segue o mouse
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".highlight-card, .social-card, .project-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}

/** Marca os filhos de uma grade para aparecerem em sequência. */
export function staggerChildren(selector) {
  document.querySelectorAll(selector).forEach((grid) => {
    [...grid.children].forEach((child, i) => {
      if (!child.hasAttribute("data-reveal")) return;
      child.setAttribute("data-stagger", "");
      child.style.setProperty("--i", i);
    });
  });
}
