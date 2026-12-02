/**
 * Galeria da Sona:
 * - Carrossel horizontal contínuo, lento e suave (loop infinito)
 * - Pausa ao passar o mouse / focar
 * - Navegação manual por setas e gestos de arraste no celular/desktop
 * - Lightbox para visualização ampliada sem cortes
 */

export function initSonaGallery(galleryConfig) {
  const viewport = document.getElementById("gallery-viewport");
  const track = document.getElementById("gallery-track");
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");

  if (!viewport || !track || !galleryConfig?.items?.length) return;

  const items = galleryConfig.items;

  // Duplica os itens para criar loop contínuo sem saltos bruscos
  const slidesData = [...items, ...items];
  track.innerHTML = slidesData
    .map(
      (item, index) => `
      <figure class="sona-slide" data-index="${index % items.length}" tabindex="0" role="button" aria-label="Ampliar ${item.alt}">
        <img src="${item.src}" alt="${item.alt}" loading="lazy" decoding="async" />
        <figcaption class="sona-slide-caption">
          <span>${item.caption || "SONA"}</span>
          <span>↗</span>
        </figcaption>
      </figure>
    `
    )
    .join("");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let offset = 0;
  let isPaused = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = 0;
  let lastTime = performance.now();
  const SPEED_PX_PER_SEC = 34;

  const getHalfWidth = () => track.scrollWidth / 2;

  const normalizeOffset = () => {
    const half = getHalfWidth();
    if (!half) return;
    if (offset >= half) offset -= half;
    if (offset < 0) offset += half;
  };

  const renderPosition = () => {
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  };

  const tick = (now) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isPaused && !isDragging && !reducedMotion) {
      offset += SPEED_PX_PER_SEC * dt;
      normalizeOffset();
      renderPosition();
    }
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);

  // Pausa no hover ou foco
  viewport.addEventListener("mouseenter", () => { isPaused = true; });
  viewport.addEventListener("mouseleave", () => { isPaused = false; });
  viewport.addEventListener("focusin", () => { isPaused = true; });
  viewport.addEventListener("focusout", () => { isPaused = false; });

  // Navegação por setas
  const stepSlide = (direction) => {
    const firstSlide = track.querySelector(".sona-slide");
    const step = (firstSlide ? firstSlide.getBoundingClientRect().width + 24 : 340) * direction;
    offset += step;
    normalizeOffset();
    renderPosition();
  };

  prevBtn?.addEventListener("click", () => stepSlide(-1));
  nextBtn?.addEventListener("click", () => stepSlide(1));

  // Gestos / Arraste (touch & mouse)
  viewport.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragMoved = 0;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    dragMoved += Math.abs(dx);
    offset -= dx;
    normalizeOffset();
    renderPosition();
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  // Lightbox
  const lightbox = document.getElementById("gallery-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeIndex = 0;

  const openLightbox = (idx) => {
    activeIndex = (idx + items.length) % items.length;
    const item = items[activeIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption || item.alt;
    lightbox.hidden = false;
    isPaused = true;
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    isPaused = false;
    document.body.style.overflow = "";
  };

  track.addEventListener("click", (e) => {
    if (dragMoved > 8) return; // Ignora clique após arraste
    const slide = e.target.closest(".sona-slide");
    if (!slide) return;
    openLightbox(Number(slide.dataset.index || 0));
  });

  track.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const slide = e.target.closest(".sona-slide");
      if (!slide) return;
      e.preventDefault();
      openLightbox(Number(slide.dataset.index || 0));
    }
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => openLightbox(activeIndex - 1));
  lightboxNext?.addEventListener("click", () => openLightbox(activeIndex + 1));

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener("keydown", (e) => {
    if (lightbox?.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") openLightbox(activeIndex + 1);
  });
}
