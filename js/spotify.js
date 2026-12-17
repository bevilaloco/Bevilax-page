/**
 * Player do Spotify (embed oficial)
 * - Não baixa nenhum arquivo de música: as faixas tocam direto do Spotify.
 * - O iframe só é carregado quando o player chega perto da tela,
 *   então a página abre instantaneamente.
 */

function toEmbedUrl(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean); // ex: ["playlist", "ID"]
    const typeIndex = parts.findIndex((p) => ["playlist", "album", "track", "artist"].includes(p));
    if (typeIndex === -1 || !parts[typeIndex + 1]) return "";
    return `https://open.spotify.com/embed/${parts[typeIndex]}/${parts[typeIndex + 1]}?utm_source=generator&theme=0`;
  } catch {
    return "";
  }
}

export function initSpotifyPlayer(playerConfig) {
  const target = document.getElementById("spotify-iframe-target");
  const titleEl = document.getElementById("spotify-title");
  const subtitleEl = document.getElementById("spotify-subtitle");
  const extLink = document.getElementById("spotify-external-link");

  if (!target || !playerConfig) return;

  if (titleEl) titleEl.textContent = playerConfig.title || "Playlist Oficial";
  if (subtitleEl) subtitleEl.textContent = playerConfig.subtitle || "BEVILAX • Spotify";
  if (extLink && playerConfig.playlistUrl) extLink.href = playerConfig.playlistUrl;

  const embedUrl = toEmbedUrl(playerConfig.playlistUrl || "");
  if (!embedUrl) {
    target.innerHTML = `<div class="audio-empty-state"><span>Coloque o link da sua playlist do Spotify em <code>config/site.config.js</code>.</span></div>`;
    return;
  }

  const height = playerConfig.height || 152;
  target.innerHTML = `<div class="spotify-skeleton" style="height:${height}px" aria-hidden="true"></div>`;

  const mount = () => {
    const iframe = document.createElement("iframe");
    iframe.src = embedUrl;
    iframe.width = "100%";
    iframe.height = String(height);
    iframe.title = "Playlist de BEVILAX no Spotify";
    iframe.loading = "lazy";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.className = "spotify-iframe";
    iframe.addEventListener("load", () => {
      iframe.classList.add("is-loaded");
      target.querySelector(".spotify-skeleton")?.remove();
    });
    target.appendChild(iframe);
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          mount();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(target);
  } else {
    mount();
  }
}
