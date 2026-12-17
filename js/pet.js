/**
 * BEVI — o mascote que segue o mouse
 * - Anda atrás do cursor (4 direções, animação de passos)
 * - Conversa quando você clica nele ou passa por certas seções
 * - Rolou a página rápido? Ele sai correndo na mesma direção
 * - Parado muito tempo, ele dorme. Digite "bevilax" para ver ele dançar.
 * Sprite: assets/pet/bevi-sprite.png (linhas: frente, costas, esquerda, direita)
 */

const FRAME_W = 104;
const FRAME_H = 188;
const ROW = { down: 0, up: 1, left: 2, right: 3 };
const STORAGE_KEY = "bevilax_pet_hidden";

const LINES = {
  hello: ["oi! 👋", "eae, tudo certo?", "bem-vindo ao meu cantinho!", "opa, chegou visita"],
  poke: [
    "ei! isso faz cócegas",
    "quer ver a galeria? desce aí 👇",
    "segue lá no TikTok hein",
    "cola no Discord!",
    "tô de olho em você 👀",
    "esse óculos é estiloso, né?",
    "bora pro VRChat?",
    "aperta play na playlist 🎵",
  ],
  annoyed: ["para de me cutucar 😤", "ok ok, já entendi!", "aaa chega!"],
  runDown: ["AAAAH!", "calma, calma!", "pera aí!!", "tô indo, tô indo!"],
  runUp: ["volta volta volta!", "esqueci algo lá em cima!", "ué, subiu?!"],
  tired: ["ufa... 😮‍💨", "que corrida...", "me deixa respirar"],
  sleep: ["zzz..."],
  wake: ["hã? tô acordado!", "não tava dormindo não"],
  dance: ["é o BEVILAX! 🕺", "sabe a senha, hein 😎"],
  sections: {
    galeria: ["essas fotos ficaram brabas", "olha eu aí! 📸"],
    redes: ["me segue em todas! 🙏", "o Discord é o melhor lugar"],
    "nova-trackers": ["usa meu cupomzinho? 🥺", "por favorzinho... cupom BEVILAX 🥺👉👈", "usa meu cupom, vai 🥺"],
    contato: ["manda um salve!", "bora fazer uma parceria?"],
    sobre: ["essa é a minha história", "prazer, Bevilax!"],
  },
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function initPet() {
  if (window.__beviPet) return;
  window.__beviPet = true;

  let hidden = false;
  try { hidden = localStorage.getItem(STORAGE_KEY) === "1"; } catch {}

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- DOM ---
  const root = document.createElement("div");
  root.className = "bevi-pet";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="bevi-bubble"></div>
    <div class="bevi-body"><div class="bevi-sprite"></div></div>
    <div class="bevi-shadow"></div>
    <button type="button" class="bevi-close" title="Esconder o Bevi" tabindex="-1">×</button>
  `;
  document.body.appendChild(root);

  const showBtn = document.createElement("button");
  showBtn.type = "button";
  showBtn.className = "bevi-show";
  showBtn.title = "Chamar o Bevi de volta";
  showBtn.setAttribute("aria-label", "Mostrar o mascote Bevi");
  showBtn.textContent = "🐺";
  document.body.appendChild(showBtn);

  const bubble = root.querySelector(".bevi-bubble");
  const body = root.querySelector(".bevi-body");
  const sprite = root.querySelector(".bevi-sprite");

  // --- Estado ---
  const SCALE = window.innerWidth < 600 ? 0.48 : 0.66;
  const W = FRAME_W * SCALE;
  const H = FRAME_H * SCALE;
  root.style.setProperty("--pet-scale", SCALE);

  let x = window.innerWidth - W - 40;
  let y = window.innerHeight - H - 30;
  let tx = x, ty = y;
  let dir = "down";
  let frame = 0, frameClock = 0;
  let mode = "idle"; // idle | walk | run | tired | sleep | dance
  let modeUntil = 0;
  let lastActive = performance.now();
  let mouseSeen = false;
  let pokes = 0, pokeTimer = 0;
  let bubbleTimer = 0;
  let lastSection = "";
  let lastSectionTalk = 0;
  let lastNovaTalk = -1e9;
  let inNova = false;
  let lastScrollY = window.scrollY;
  let lastScrollT = performance.now();
  let scrollVel = 0;

  const say = (text, ms = 2600) => {
    bubble.textContent = text;
    bubble.classList.add("is-on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-on"), ms);
  };

  const burst = (chars, n = 6) => {
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = "bevi-particle";
      p.textContent = pick(chars);
      p.style.left = `${x + W / 2}px`;
      p.style.top = `${y + H * 0.3}px`;
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 120}px`);
      p.style.setProperty("--dy", `${-40 - Math.random() * 70}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  };

  const dust = () => {
    const p = document.createElement("span");
    p.className = "bevi-dust";
    p.style.left = `${x + W / 2 + (Math.random() - 0.5) * W * 0.6}px`;
    p.style.top = `${y + H - 6}px`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 600);
  };

  const sweat = () => {
    const p = document.createElement("span");
    p.className = "bevi-sweat";
    const side = Math.random() < 0.5 ? -1 : 1;
    p.style.left = `${x + W / 2 + side * W * 0.38}px`;
    p.style.top = `${y + H * 0.2}px`;
    p.style.setProperty("--dx", `${side * (18 + Math.random() * 22)}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 700);
  };

  const setMode = (m, ms = 0) => {
    mode = m;
    modeUntil = ms ? performance.now() + ms : 0;
    root.dataset.mode = m;
  };

  const wake = () => {
    if (mode === "sleep") { setMode("idle"); say(pick(LINES.wake)); }
    lastActive = performance.now();
  };

  // --- Entrada ---
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mouseSeen = true;
    // fica do lado do cursor, sem tampar o que a pessoa vai clicar
    tx = e.clientX + 26;
    ty = e.clientY + 18;
    wake();
  }, { passive: true });

  root.addEventListener("pointerenter", () => {
    if (!root.dataset.greeted) { root.dataset.greeted = "1"; say(pick(LINES.hello)); }
  });

  body.addEventListener("click", (e) => {
    e.stopPropagation();
    wake();
    pokes++;
    clearTimeout(pokeTimer);
    pokeTimer = setTimeout(() => (pokes = 0), 1500);
    root.classList.remove("is-hop");
    void root.offsetWidth;
    root.classList.add("is-hop");
    if (inNova) {
      navigator.clipboard?.writeText("BEVILAX").catch(() => {});
      say("copiei o cupom BEVILAX pra você! 🥺💗", 3000);
      burst(["💗", "🥺", "✦"], 8);
      return;
    }
    if (pokes >= 4) { say(pick(LINES.annoyed)); burst(["💢", "😤"], 4); pokes = 0; }
    else { say(pick(LINES.poke)); burst(["❤", "✦", "♪"], 5); }
  });

  root.querySelector(".bevi-close").addEventListener("click", (e) => {
    e.stopPropagation();
    setHidden(true);
  });
  showBtn.addEventListener("click", () => { setHidden(false); say("voltei! 😁"); });

  function setHidden(v) {
    hidden = v;
    root.hidden = v;
    showBtn.classList.toggle("is-on", v);
    try { localStorage.setItem(STORAGE_KEY, v ? "1" : "0"); } catch {}
  }
  setHidden(hidden);

  // Senha secreta: digitar "bevilax"
  let typed = "";
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-7);
    if (typed === "bevilax" && !hidden) {
      setMode("dance", 2400);
      say(pick(LINES.dance), 2400);
      burst(["✦", "★", "♪", "❤"], 14);
    }
  });

  // Rolagem rápida = sai correndo
  window.addEventListener("scroll", () => {
    const now = performance.now();
    const dt = Math.max(16, now - lastScrollT);
    const v = (window.scrollY - lastScrollY) / dt; // px por ms
    scrollVel = scrollVel * 0.5 + v * 0.5;
    lastScrollY = window.scrollY;
    lastScrollT = now;
    if (reduced || hidden) return;
    if (Math.abs(scrollVel) > 1.6 && mode !== "run") {
      wake();
      const down = scrollVel > 0;
      dir = down ? "down" : "up";
      setMode("run", 1500);
      tx = Math.min(Math.max(x, 20), window.innerWidth - W - 20);
      ty = down ? window.innerHeight - H - 8 : 8;
      say(pick(down ? LINES.runDown : LINES.runUp), 1400);
    }
  }, { passive: true });

  // Comentários por seção
  const sectionIds = Object.keys(LINES.sections);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.target.id === "nova-trackers") inNova = en.isIntersecting;
      if (!en.isIntersecting) return;
      const id = en.target.id;
      const now = performance.now();
      if (id === "nova-trackers" && !hidden && now - lastNovaTalk > 15000) {
        lastNovaTalk = now;
        lastSection = id;
        lastSectionTalk = now;
        setTimeout(() => {
          if (mode === "run") return;
          inNova = true;
          setMode("beg", 3800);
          dir = "down";
          say(pick(LINES.sections["nova-trackers"]), 3800);
          burst(["🥺", "💗", "✦"], 5);
        }, 700);
        return;
      }
      if (id !== lastSection && now - lastSectionTalk > 9000 && mode !== "run" && !hidden) {
        lastSection = id;
        lastSectionTalk = now;
        setTimeout(() => { if (mode !== "run") say(pick(LINES.sections[id])); }, 900);
      }
    });
  }, { threshold: 0.5 });
  sectionIds.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  // Sem mouse (celular): passeia no canto de baixo
  let wanderT = 0;
  const wander = (now) => {
    if (mouseSeen || mode === "run") return;
    if (now > wanderT) {
      wanderT = now + 3500 + Math.random() * 3000;
      tx = 16 + Math.random() * (window.innerWidth - W - 32);
      ty = window.innerHeight - H - 16;
    }
  };

  window.addEventListener("resize", () => {
    x = Math.min(x, window.innerWidth - W);
    y = Math.min(y, window.innerHeight - H);
  });

  // --- Loop ---
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    if (hidden) { requestAnimationFrame(tick); return; }

    if (modeUntil && now > modeUntil) {
      if (mode === "run") { setMode("tired", 1600); say(pick(LINES.tired), 1600); }
      else setMode("idle");
    }
    wander(now);

    const dx = tx - x, dy = ty - y;
    const dist = Math.hypot(dx, dy);
    const running = mode === "run";
    const canMove = mode !== "tired" && mode !== "dance" && mode !== "sleep" && mode !== "beg";
    const stopAt = running ? 4 : 14;

    if (canMove && dist > stopAt) {
      const speed = running ? 900 : Math.min(260, 90 + dist * 1.2);
      const step = Math.min(dist, speed * dt);
      x += (dx / dist) * step;
      y += (dy / dist) * step;
      if (!running) {
        dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        if (mode !== "walk") setMode("walk");
      }
      frameClock += dt * (running ? 16 : 7.5);
      // correndo desesperado: braços pra cima + gotas de suor
      const panic = running && (dir === "down" || dir === "up");
      frame = (panic ? 3 : 1) + (Math.floor(frameClock) % 2);
      if (running && Math.random() < 0.35) dust();
      if (running && Math.random() < 0.22) sweat();
    } else {
      if (mode === "walk") setMode("idle");
      if (mode === "run" && dist <= stopAt) { setMode("tired", 1600); say(pick(LINES.tired), 1600); }
      if (mode === "dance") {
        frameClock += dt * 6;
        dir = ["down", "right", "up", "left"][Math.floor(frameClock) % 4];
        frame = 1 + (Math.floor(frameClock * 2) % 2);
      } else {
        frame = 0;
        if (mode === "idle" || mode === "tired") dir = mode === "tired" ? "down" : dir;
      }
    }

    // dorme se ficar muito tempo parado
    if (mode === "idle" && now - lastActive > 25000) {
      setMode("sleep");
      dir = "down";
      say(pick(LINES.sleep), 600000);
    }

    x = Math.max(0, Math.min(window.innerWidth - W, x));
    y = Math.max(0, Math.min(window.innerHeight - H, y));
    root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    sprite.style.backgroundPosition = `${-frame * FRAME_W}px ${-ROW[dir] * FRAME_H}px`;
    requestAnimationFrame(tick);
  };

  setTimeout(() => { if (!hidden) say(pick(LINES.hello)); }, 1800);
  requestAnimationFrame(tick);
}
