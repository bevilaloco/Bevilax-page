import { SITE_CONFIG } from "../config/site.config.js?v=20261217f";
import { getSocialIcon } from "./icons.js?v=20261217f";
import { initThemeAndMotion } from "./theme.js?v=20261217f";
import { initSonaGallery } from "./gallery.js?v=20261217f";
import { initSpotifyPlayer } from "./spotify.js?v=20261217f";
import { initMotion, staggerChildren } from "./motion.js?v=20261217f";
import { initPet } from "./pet.js?v=20261217f";

function setText(id, text) {
  const el = document.getElementById(id);
  if (el && text !== undefined) el.textContent = text;
}

function hydrateBrandAndHero() {
  document.title = `${SITE_CONFIG.brand.name} — ${SITE_CONFIG.brand.tagline}`;
  document.querySelectorAll('[data-config="brand-name"]').forEach((el) => {
    el.textContent = SITE_CONFIG.brand.name;
  });
  document.querySelectorAll('[data-config="views-label"]').forEach((el) => {
    el.textContent = SITE_CONFIG.visitorCounter.label;
  });

  setText("hero-badge-text", SITE_CONFIG.hero.badge);
  setText("hero-title", SITE_CONFIG.hero.title);
  setText("hero-subtitle", SITE_CONFIG.hero.subtitle);

  const heroImg = document.getElementById("hero-sona-img");
  if (heroImg) {
    heroImg.src = SITE_CONFIG.hero.featuredImage.src;
    heroImg.alt = SITE_CONFIG.hero.featuredImage.alt;
  }

  const primaryCta = document.getElementById("hero-primary-cta");
  if (primaryCta) {
    primaryCta.href = SITE_CONFIG.hero.primaryCta.href;
    const span = primaryCta.querySelector("span");
    if (span) span.textContent = SITE_CONFIG.hero.primaryCta.label;
  }

  const secondaryCta = document.getElementById("hero-secondary-cta");
  if (secondaryCta) {
    secondaryCta.href = SITE_CONFIG.hero.secondaryCta.href;
    secondaryCta.textContent = SITE_CONFIG.hero.secondaryCta.label;
  }

  const quickSocials = document.getElementById("hero-quick-socials");
  if (quickSocials) {
    quickSocials.innerHTML = SITE_CONFIG.socials.items
      .map(
        (s) => `
        <a
          href="${s.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="quick-social-pill"
          style="--social-accent: ${s.accent}"
        >
          ${getSocialIcon(s.icon)}
          <span>${s.name}</span>
        </a>
      `
      )
      .join("");
  }

  setText("footer-note", SITE_CONFIG.brand.footerNote);
}

function hydrateAbout() {
  setText("about-eyebrow", SITE_CONFIG.about.eyebrow);
  setText("about-heading", SITE_CONFIG.about.heading);

  const aboutImg = document.getElementById("about-img");
  if (aboutImg) {
    aboutImg.src = SITE_CONFIG.about.image.src;
    aboutImg.alt = SITE_CONFIG.about.image.alt;
  }

  const paragraphsEl = document.getElementById("about-paragraphs");
  if (paragraphsEl) {
    paragraphsEl.innerHTML = SITE_CONFIG.about.paragraphs
      .map((p) => `<p>${p}</p>`)
      .join("");
  }

  const highlightsEl = document.getElementById("about-highlights");
  if (highlightsEl) {
    highlightsEl.innerHTML = SITE_CONFIG.about.highlights
      .map(
        (item) => `
        <div class="highlight-card">
          <div class="highlight-label">${item.label}</div>
          <div class="highlight-value">${item.value}</div>
        </div>
      `
      )
      .join("");
  }
}

function hydrateGalleryHeader() {
  setText("gallery-eyebrow", SITE_CONFIG.gallery.eyebrow);
  setText("gallery-heading", SITE_CONFIG.gallery.heading);
  setText("gallery-subtitle", SITE_CONFIG.gallery.subtitle);
}

function hydrateSocials() {
  setText("socials-eyebrow", SITE_CONFIG.socials.eyebrow);
  setText("socials-heading", SITE_CONFIG.socials.heading);
  setText("socials-subtitle", SITE_CONFIG.socials.subtitle);

  const grid = document.getElementById("socials-grid");
  if (!grid) return;

  grid.innerHTML = SITE_CONFIG.socials.items
    .map(
      (item) => `
      <a
        href="${item.url}"
        target="_blank"
        rel="noopener noreferrer"
        class="social-card"
        style="--social-accent: ${item.accent}"
        data-reveal
      >
        <div class="social-icon-box">${getSocialIcon(item.icon)}</div>
        <div>
          <div class="social-name">${item.name}</div>
          <div class="social-handle">${item.handle}</div>
        </div>
        <div class="social-arrow">ACESSAR ↗</div>
      </a>
    `
    )
    .join("");
}

function hydrateNovaTrackers() {
  const nt = SITE_CONFIG.novaTrackers;
  const mainLink = document.getElementById("nova-main-link");
  const logo = document.getElementById("nova-logo");
  const video = document.getElementById("nova-video");

  if (mainLink) mainLink.href = nt.url;
  if (logo) {
    logo.src = nt.logoSrc;
    logo.alt = nt.logoAlt;
  }
  // O vídeo só é baixado quando aparece na tela, e pausa quando sai dela
  if (video && nt.videoSrc) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (!video.src) video.src = nt.videoSrc;
          video.play().catch(() => {});
        } else if (video.src) {
          video.pause();
        }
      });
    }, { rootMargin: "150px" });
    io.observe(video);
  }

  setText("nova-badge", nt.badge);
  setText("nova-title", nt.title);
  setText("nova-subtitle", nt.subtitle);
  setText("coupon-eyebrow", nt.coupon.eyebrow);
  setText("coupon-code", nt.coupon.code);
  setText("coupon-caption", nt.coupon.caption);
  setText("copy-coupon-label", nt.coupon.copyButtonLabel);
  setText("coupon-toast-text", nt.coupon.copiedLabel);

  const ctaLabel = document.querySelector("#nova-cta-label span");
  if (ctaLabel) ctaLabel.textContent = nt.ctaLabel;

  // Copiar cupom automaticamente com confirmação animada
  const copyBtn = document.getElementById("btn-copy-coupon");
  const toast = document.getElementById("coupon-toast");
  let toastTimer = null;

  copyBtn?.addEventListener("click", async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const code = nt.coupon.code;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = code;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }

    if (toast) {
      toast.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, 2600);
    }
  });
}

function hydrateProjectsAndContact() {
  setText("projects-eyebrow", SITE_CONFIG.projects.eyebrow);
  setText("projects-heading", SITE_CONFIG.projects.heading);
  setText("projects-subtitle", SITE_CONFIG.projects.subtitle);

  const projectsGrid = document.getElementById("projects-grid");
  if (projectsGrid) {
    projectsGrid.innerHTML = SITE_CONFIG.projects.items
      .map((proj) => {
        const mediaHtml = proj.video
          ? `<video src="${proj.video}" autoplay muted loop playsinline preload="metadata"></video>`
          : `<img src="${proj.image}" alt="${proj.title}"${proj.imagePosition ? ` style="--focus: ${proj.imagePosition}"` : ""} loading="lazy" decoding="async" />`;

        const linkHtml = proj.link
          ? `<a href="${proj.link}" target="_blank" rel="noopener noreferrer" class="project-link">${proj.linkLabel || "Ver mais"} ↗</a>`
          : "";

        return `
          <article class="project-card glass-card" data-reveal>
            <div class="project-media">${mediaHtml}</div>
            <div class="project-body">
              <span class="project-tag">${proj.tag}</span>
              <h3 class="project-title">${proj.title}</h3>
              <p class="project-desc">${proj.description}</p>
              ${linkHtml}
            </div>
          </article>
        `;
      })
      .join("");
  }

  setText("contact-eyebrow", SITE_CONFIG.contact.eyebrow);
  setText("contact-heading", SITE_CONFIG.contact.heading);
  setText("contact-desc", SITE_CONFIG.contact.description);

  const contactActions = document.getElementById("contact-actions");
  if (contactActions) {
    const primary = `<a href="${SITE_CONFIG.contact.primaryAction.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${SITE_CONFIG.contact.primaryAction.label} ↗</a>`;
    const socials = SITE_CONFIG.socials.items
      .map(
        (s) =>
          `<a href="${s.url}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">${getSocialIcon(s.icon)}<span>${s.name}</span></a>`
      )
      .join("");
    contactActions.innerHTML = primary + socials;
  }
}

function hydrateStore() {
  const st = SITE_CONFIG.store;
  const section = document.getElementById("loja");
  if (!st || !st.url) { section?.remove(); document.getElementById("hero-store-pill")?.remove(); return; }
  const card = document.getElementById("store-card");
  if (card) card.href = st.url;
  const img = document.getElementById("store-img");
  if (img && st.image) { img.src = st.image; img.alt = st.imageAlt || ""; }
  setText("store-eyebrow", st.eyebrow);
  setText("store-heading", st.heading);
  setText("store-text", st.text);
  setText("store-cta-label", st.ctaLabel);
  setText("store-launch-label", st.launchLabel);
  setText("hero-store-pill-text", st.heroPill);
  setText("store-price", st.price);
  const feats = document.getElementById("store-features");
  if (feats) {
    if (st.features?.length) feats.innerHTML = st.features.map((f) => `<li>${f}</li>`).join("");
    else feats.remove();
  }
  const all = document.getElementById("store-all-link");
  if (all) { if (st.storeUrl) all.href = st.storeUrl; else all.remove(); }
  if (!st.price) document.getElementById("store-price")?.remove();
  if (!st.launch) {
    document.getElementById("store-launch-badge")?.remove();
    document.querySelector(".nav-new-dot")?.remove();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  hydrateBrandAndHero();
  hydrateAbout();
  hydrateGalleryHeader();
  hydrateSocials();
  hydrateStore();
  hydrateNovaTrackers();
  hydrateProjectsAndContact();

  initSonaGallery(SITE_CONFIG.gallery);
  staggerChildren(".socials-grid, .projects-grid, .about-highlights");
  initThemeAndMotion();
  initMotion();
  initPet();
  initSpotifyPlayer(SITE_CONFIG.spotify);
});
