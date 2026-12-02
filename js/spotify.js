/**
 * Player de Música HTML5 Audio Próprio
 * - Reprodução estritamente sequencial (faixa 1 até a última, sem Shuffle e sem Repeat)
 * - Avança para a próxima faixa somente quando a atual termina por completo ("ended")
 * - Volume inicial em 25% (0.25), com slider real, botão de silenciar/reativar e persistência em localStorage
 * - Tenta iniciar automaticamente; se bloqueado pelo navegador, exibe o botão animado "TOCAR MÚSICA"
 */

const VOLUME_STORAGE_KEY = "bevilax_player_volume";
const MUTED_STORAGE_KEY = "bevilax_player_muted";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function initSpotifyPlayer(playerConfig) {
  const target = document.getElementById("spotify-iframe-target");
  const playPromptBtn = document.getElementById("spotify-play-btn");
  const playPromptLabel = document.getElementById("spotify-play-btn-label");
  const titleEl = document.getElementById("spotify-title");
  const subtitleEl = document.getElementById("spotify-subtitle");
  const extLink = document.getElementById("spotify-external-link");

  if (!target || !playerConfig) return;

  if (titleEl) titleEl.textContent = playerConfig.title || "Playlist Oficial";
  if (subtitleEl) subtitleEl.textContent = playerConfig.subtitle || "BEVILAX • Player Sequencial";
  if (playPromptLabel) playPromptLabel.textContent = playerConfig.autoplayPromptLabel || "TOCAR MÚSICA";
  if (extLink && playerConfig.playlistUrl) extLink.href = playerConfig.playlistUrl;

  const tracks = Array.isArray(playerConfig.tracks) ? playerConfig.tracks : [];

  if (tracks.length === 0) {
    target.innerHTML = `
      <div class="audio-empty-state">
        <span>Nenhuma faixa configurada ainda. Adicione seus arquivos <code>.mp3</code> ou <code>.ogg</code> em <code>assets/music/</code> e liste-os em <code>config/site.config.js</code>.</span>
      </div>
    `;
    if (playPromptBtn) playPromptBtn.hidden = true;
    return;
  }

  // Estado persistido de volume (padrão 25%)
  const defaultVol = typeof playerConfig.defaultVolume === "number" ? playerConfig.defaultVolume : 0.25;
  const savedVolRaw = localStorage.getItem(VOLUME_STORAGE_KEY);
  const initialVol = savedVolRaw !== null ? Math.min(1, Math.max(0, Number(savedVolRaw))) : defaultVol;
  const initialMuted = localStorage.getItem(MUTED_STORAGE_KEY) === "true";

  const audio = new Audio();
  audio.preload = "metadata";
  audio.volume = Number.isFinite(initialVol) ? initialVol : 0.25;
  audio.muted = initialMuted;

  let currentIndex = 0;

  target.innerHTML = `
    <div class="audio-player-shell">
      <div class="audio-track-info">
        <img class="audio-cover" id="audio-cover" src="" alt="Capa da faixa" />
        <div class="audio-meta">
          <div class="audio-track-title" id="audio-track-title">—</div>
          <div class="audio-track-artist" id="audio-track-artist">—</div>
        </div>
      </div>

      <div class="audio-center-controls">
        <div class="audio-buttons">
          <button type="button" class="audio-ctrl-btn" id="audio-prev-btn" aria-label="Música anterior" title="Anterior">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
          </button>
          <button type="button" class="audio-play-toggle" id="audio-play-toggle" aria-label="Tocar ou pausar" title="Tocar / Pausar">
            <svg class="icon-play" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            <svg class="icon-pause" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" hidden><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>
          <button type="button" class="audio-ctrl-btn" id="audio-next-btn" aria-label="Próxima música" title="Próxima">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
          </button>
        </div>

        <div class="audio-progress-row">
          <span class="audio-time" id="audio-current-time">0:00</span>
          <input type="range" class="audio-progress-slider" id="audio-progress" min="0" max="100" value="0" step="0.1" aria-label="Progresso da música" />
          <span class="audio-time" id="audio-duration">0:00</span>
        </div>
      </div>

      <div class="audio-volume-controls">
        <button type="button" class="audio-ctrl-btn" id="audio-mute-btn" aria-label="Silenciar ou reativar som" title="Silenciar / Reativar">
          <svg class="icon-vol-on" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
          <svg class="icon-vol-off" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" hidden><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" x2="17" y1="9" y2="15"/><line x1="17" x2="23" y1="9" y2="15"/></svg>
        </button>
        <input type="range" class="audio-volume-slider" id="audio-volume" min="0" max="100" value="${Math.round(audio.volume * 100)}" aria-label="Controle de volume" />
        <span class="audio-volume-pct" id="audio-volume-pct">${audio.muted ? "0%" : `${Math.round(audio.volume * 100)}%`}</span>
      </div>
    </div>
  `;

  const coverEl = document.getElementById("audio-cover");
  const trackTitleEl = document.getElementById("audio-track-title");
  const trackArtistEl = document.getElementById("audio-track-artist");
  const prevBtn = document.getElementById("audio-prev-btn");
  const playToggleBtn = document.getElementById("audio-play-toggle");
  const nextBtn = document.getElementById("audio-next-btn");
  const iconPlay = playToggleBtn?.querySelector(".icon-play");
  const iconPause = playToggleBtn?.querySelector(".icon-pause");
  const currentTimeEl = document.getElementById("audio-current-time");
  const durationEl = document.getElementById("audio-duration");
  const progressSlider = document.getElementById("audio-progress");
  const muteBtn = document.getElementById("audio-mute-btn");
  const iconVolOn = muteBtn?.querySelector(".icon-vol-on");
  const iconVolOff = muteBtn?.querySelector(".icon-vol-off");
  const volumeSlider = document.getElementById("audio-volume");
  const volumePctEl = document.getElementById("audio-volume-pct");

  const syncPlayStateUI = () => {
    const playing = !audio.paused && !audio.ended;
    if (iconPlay) iconPlay.hidden = playing;
    if (iconPause) iconPause.hidden = !playing;
    if (playPromptBtn) playPromptBtn.hidden = playing;
  };

  const syncVolumeUI = () => {
    const isMuted = audio.muted || audio.volume === 0;
    if (iconVolOn) iconVolOn.hidden = isMuted;
    if (iconVolOff) iconVolOff.hidden = !isMuted;
    if (volumeSlider) volumeSlider.value = String(audio.muted ? 0 : Math.round(audio.volume * 100));
    if (volumePctEl) volumePctEl.textContent = isMuted ? "0%" : `${Math.round(audio.volume * 100)}%`;
  };

  const loadTrack = (index) => {
    currentIndex = index;
    const track = tracks[currentIndex];
    audio.src = track.src;
    if (trackTitleEl) trackTitleEl.textContent = track.title || `Faixa ${currentIndex + 1}`;
    if (trackArtistEl) trackArtistEl.textContent = track.artist || "BEVILAX";
    if (coverEl) {
      coverEl.src = track.cover || "assets/sona/sona-02.jpg";
      coverEl.alt = track.title || "Capa da faixa";
    }
    if (progressSlider) progressSlider.value = "0";
    if (currentTimeEl) currentTimeEl.textContent = "0:00";
    if (durationEl) durationEl.textContent = "0:00";

    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= tracks.length - 1;
  };

  const attemptPlay = async () => {
    try {
      await audio.play();
      syncPlayStateUI();
    } catch {
      syncPlayStateUI();
      if (playPromptBtn) playPromptBtn.hidden = false;
    }
  };

  // Eventos do elemento Audio
  audio.addEventListener("loadedmetadata", () => {
    if (durationEl) durationEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    if (progressSlider) progressSlider.value = String(pct);
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener("play", syncPlayStateUI);
  audio.addEventListener("pause", syncPlayStateUI);

  // Reprodução estritamente sequencial: avança somente ao terminar por completo
  audio.addEventListener("ended", () => {
    if (currentIndex + 1 < tracks.length) {
      loadTrack(currentIndex + 1);
      attemptPlay();
    } else {
      syncPlayStateUI();
    }
  });

  // Controles de reprodução
  playToggleBtn?.addEventListener("click", () => {
    if (audio.paused) {
      attemptPlay();
    } else {
      audio.pause();
    }
  });

  playPromptBtn?.addEventListener("click", () => {
    attemptPlay();
  });

  prevBtn?.addEventListener("click", () => {
    if (currentIndex > 0) {
      loadTrack(currentIndex - 1);
      attemptPlay();
    }
  });

  nextBtn?.addEventListener("click", () => {
    if (currentIndex + 1 < tracks.length) {
      loadTrack(currentIndex + 1);
      attemptPlay();
    }
  });

  progressSlider?.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(progressSlider.value) / 100) * audio.duration;
  });

  // Controles de volume e mudo com persistência
  volumeSlider?.addEventListener("input", () => {
    const vol = Math.min(1, Math.max(0, Number(volumeSlider.value) / 100));
    audio.volume = vol;
    audio.muted = vol === 0;
    localStorage.setItem(VOLUME_STORAGE_KEY, String(vol));
    localStorage.setItem(MUTED_STORAGE_KEY, String(audio.muted));
    syncVolumeUI();
  });

  muteBtn?.addEventListener("click", () => {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) {
      audio.volume = defaultVol;
      localStorage.setItem(VOLUME_STORAGE_KEY, String(defaultVol));
    }
    localStorage.setItem(MUTED_STORAGE_KEY, String(audio.muted));
    syncVolumeUI();
  });

  // Inicializa na primeira música e tenta reproduzir
  loadTrack(0);
  syncVolumeUI();
  attemptPlay();
}
