/**
 * BEVI — o mascote que vive no site
 * - Anda sozinho pela tela, para, olha em volta, senta, dorme. Faz o que quer.
 * - Quando o mouse chega perto, ele PARA e vira pra você (não foge).
 * - De vez em quando ele vai até o mouse dar um oi, e depois volta pra vida dele.
 * - Rolando a página devagar: ele anda junto. Rolando rápido: sai correndo desesperado.
 * - Dá pra pegar ele com o mouse e arrastar (ele não gosta muito).
 * - Clique pra conversar. Na Nova Trackers ele pede pra você usar o cupom 🥺
 * - Digite "bevilax" no teclado pra ver ele dançar.
 * Sprite: assets/pet/bevi-sprite.png
 *   linhas: frente, costas, esquerda, direita
 *   colunas: parado, passo A, passo B, correndo A, correndo B
 */

const FRAME_W = 144;
const FRAME_H = 212;
const ROW = { down: 0, up: 1, left: 2, right: 3 };
const STORAGE_KEY = "bevilax_pet_hidden";

const LINES = {
  hello: ["oi! 👋", "eae, tudo certo?", "opa, chegou visita", "bem-vindo!"],
  greetMouse: ["ei, você! 👋", "tô de olho 👀", "oi oi", "que foi? 😄"],
  poke: [
    "isso faz cócegas",
    "desce aí pra ver a galeria 👇",
    "segue lá no TikTok hein",
    "cola no Discord!",
    "aperta play na playlist 🎵",
    "esse óculos é estiloso, né?",
    "bora pro VRChat?",
  ],
  annoyed: ["para de me cutucar 😤", "ok ok, já entendi!", "aaa chega!"],
  thinking: ["hmm...", "o que será que tem ali?", "🎵 la la la", "...", "que site bonito, né"],
  runDown: ["AAAAH!", "calma, calma!", "pera aí!!"],
  runUp: ["volta volta volta!", "ué, subiu?!", "espera eu!"],
  tired: ["ufa... 😮‍💨", "que corrida...", "me deixa respirar"],
  held: ["me solta!! 😱", "ei ei ei!", "tô voando!"],
  dropped: ["ufa, chão firme", "não faz mais isso 😤", "tontinho..."],
  sleep: ["zzz..."],
  wake: ["hã? tô acordado!", "não tava dormindo não"],
  dance: ["é o BEVILAX! 🕺", "sabe a senha, hein 😎"],
  promo: ["saiu a Nova Beast Reindeer! 🦌", "já viu minha rena nova? 🎄", "lançamento na loja! 🛍️"],
  sections: {
    galeria: ["essas fotos ficaram brabas", "olha eu aí! 📸"],
    redes: ["me segue em todas! 🙏", "o Discord é o melhor lugar"],
    "nova-trackers": ["usa meu cupomzinho? 🥺", "por favorzinho... cupom BEVILAX 🥺👉👈", "usa meu cupom, vai 🥺"],
    contato: ["manda um salve!", "bora fazer uma parceria?"],
    sobre: ["essa é a minha história", "prazer, Bevilax!"],
    loja: ["olha minha rena nova! 🦌", "Nova Beast Reindeer saiu! 🎄", "compra a rena, vai 🥺🦌"],
  },
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);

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

  // --- Tamanho (menorzinho) ---
  const SCALE = window.innerWidth < 600 ? 0.34 : 0.42;
  const W = FRAME_W * SCALE;
  const H = FRAME_H * SCALE;
  root.style.setProperty("--pet-scale", SCALE);

  // --- Estado ---
  let x = window.innerWidth * rand(0.55, 0.85);
  let y = window.innerHeight - H - 20;
  let tx = x, ty = y;
  let dir = "down";
  let frame = 0, frameClock = 0;
  let mode = "idle"; // idle | walk | run | tired | sleep | dance | beg | held | greet | sit
  let modeUntil = 0;
  let nextDecision = performance.now() + 2500;
  let lastInteraction = performance.now();
  let mouseX = -1e4, mouseY = -1e4, mouseMoved = 0;
  let lastGreet = 0;
  let pokes = 0, pokeTimer = 0;
  let bubbleTimer = 0;
  let lastSectionTalk = 0, lastNovaTalk = -1e9, inNova = false, lastSection = "";
  let lastScrollY = window.scrollY, lastScrollT = performance.now(), scrollVel = 0, lastScrollEvent = 0;
  let dragging = false, dragDX = 0, dragDY = 0, dragMoved = false;

  const centerX = () => x + W / 2;
  const centerY = () => y + H / 2;

  const say = (text, ms = 2600) => {
    bubble.textContent = text;
    bubble.classList.add("is-on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-on"), ms);
  };

  const spawn = (cls, left, top, props = {}, life = 1000, text = "") => {
    const p = document.createElement("span");
    p.className = cls;
    if (text) p.textContent = text;
    p.style.left = `${left}px`;
    p.style.top = `${top}px`;
    for (const k in props) p.style.setProperty(k, props[k]);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), life);
  };
  const burst = (chars, n = 6) => {
    for (let i = 0; i < n; i++) {
      spawn("bevi-particle", centerX(), y + H * 0.3,
        { "--dx": `${rand(-55, 55)}px`, "--dy": `${rand(-100, -40)}px` }, 1000, pick(chars));
    }
  };
  const dust = () => spawn("bevi-dust", centerX() + rand(-W * 0.3, W * 0.3), y + H - 4, {}, 600);
  const sweat = () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    spawn("bevi-sweat", centerX() + side * W * 0.38, y + H * 0.2, { "--dx": `${side * rand(14, 30)}px` }, 700);
  };

  const setMode = (m, ms = 0) => {
    mode = m;
    modeUntil = ms ? performance.now() + ms : 0;
    root.dataset.mode = m;
  };

  const faceToward = (px, py) => {
    const dx = px - centerX(), dy = py - centerY();
    dir = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  };

  const walkTo = (nx, ny) => {
    tx = Math.max(8, Math.min(window.innerWidth - W - 8, nx));
    ty = Math.max(70, Math.min(window.innerHeight - H - 8, ny));
    setMode("walk");
  };

  const wake = () => {
    if (mode === "sleep") { setMode("idle"); say(pick(LINES.wake)); }
  };

  // --- Cérebro: decide sozinho o que fazer ---
  const decide = (now) => {
    const r = Math.random();
    const mouseRecent = now - mouseMoved < 4000;
    if (mouseRecent && now - lastGreet > 20000 && r < 0.25) {
      // vai dar um oi pro mouse (mas para antes de chegar)
      lastGreet = now;
      const ang = Math.atan2(centerY() - mouseY, centerX() - mouseX);
      walkTo(mouseX + Math.cos(ang) * 70 - W / 2, mouseY + Math.sin(ang) * 70 - H / 2);
      root.dataset.goal = "greet";
    } else if (r < 0.65) {
      // passeia
      walkTo(x + rand(-320, 320), y + rand(-220, 220));
      root.dataset.goal = "";
    } else if (r < 0.8) {
      // olha em volta
      setMode("idle");
      dir = pick(["left", "right", "down", "down"]);
      if (Math.random() < 0.3) say(pick(Math.random() < 0.4 ? LINES.promo : LINES.thinking), 2400);
    } else if (r < 0.9) {
      setMode("sit", rand(4000, 7000));
      dir = "down";
    } else {
      setMode("idle");
      dir = "down";
    }
    nextDecision = now + rand(2500, 6000);
  };

  // --- Mouse ---
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    mouseMoved = performance.now();
    if (dragging) {
      dragMoved = true;
      x = e.clientX - dragDX;
      y = e.clientY - dragDY;
    }
  }, { passive: true });

  root.addEventListener("pointerenter", () => {
    if (!root.dataset.greeted) { root.dataset.greeted = "1"; say(pick(LINES.hello)); }
  });

  // pegar e arrastar
  body.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    dragDX = e.clientX - x;
    dragDY = e.clientY - y;
    body.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved) {
      setMode("tired", 1400);
      dir = "down";
      say(pick(LINES.dropped), 2000);
      for (let i = 0; i < 4; i++) dust();
      nextDecision = performance.now() + 2500;
    }
  };
  body.addEventListener("pointerup", endDrag);
  body.addEventListener("pointercancel", endDrag);

  body.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dragMoved) { dragMoved = false; return; }
    wake();
    lastInteraction = performance.now();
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
    setMode("idle");
    dir = "down";
    nextDecision = performance.now() + 3500;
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

  // Senha secreta
  let typed = "";
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-7);
    if (typed === "bevilax" && !hidden) {
      setMode("dance", 2600);
      say(pick(LINES.dance), 2600);
      burst(["✦", "★", "♪", "❤"], 14);
    }
  });

  // --- Rolagem ---
  window.addEventListener("scroll", () => {
    const now = performance.now();
    const dt = Math.max(16, now - lastScrollT);
    const v = (window.scrollY - lastScrollY) / dt;
    scrollVel = scrollVel * 0.5 + v * 0.5;
    lastScrollY = window.scrollY;
    lastScrollT = now;
    lastScrollEvent = now;
    if (hidden || dragging || reduced) return;
    wake();
    if (Math.abs(scrollVel) > 1.6 && mode !== "run") {
      const down = scrollVel > 0;
      dir = down ? "down" : "up";
      setMode("run", 1500);
      tx = x;
      ty = down ? window.innerHeight - H - 8 : 72;
      say(pick(down ? LINES.runDown : LINES.runUp), 1400);
    }
  }, { passive: true });

  // --- Seções ---
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const id = en.target.id;
      if (id === "nova-trackers") inNova = en.isIntersecting;
      if (!en.isIntersecting || hidden) return;
      const now = performance.now();
      if (id === "nova-trackers" && now - lastNovaTalk > 15000) {
        lastNovaTalk = lastSectionTalk = now;
        lastSection = id;
        setTimeout(() => {
          if (mode === "run" || dragging) return;
          setMode("beg", 3800);
          dir = "down";
          say(pick(LINES.sections["nova-trackers"]), 3800);
          burst(["🥺", "💗", "✦"], 5);
        }, 700);
        return;
      }
      if (id !== lastSection && now - lastSectionTalk > 9000 && mode !== "run") {
        lastSection = id;
        lastSectionTalk = now;
        setTimeout(() => { if (mode !== "run" && !dragging) say(pick(LINES.sections[id])); }, 900);
      }
    });
  }, { threshold: 0.5 });
  Object.keys(LINES.sections).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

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

    // tempo dos modos
    if (modeUntil && now > modeUntil) {
      if (mode === "run") { setMode("tired", 1500); dir = "down"; say(pick(LINES.tired), 1500); }
      else { setMode("idle"); nextDecision = now + rand(800, 2000); }
    }

    // mouse perto = ele para e olha pra você
    const mouseDist = Math.hypot(mouseX - centerX(), mouseY - centerY());
    const mouseNear = mouseDist < 110 && now - mouseMoved < 3000;
    const busy = ["run", "tired", "dance", "beg", "sleep"].includes(mode) || dragging;

    // rolagem devagar = anda junto
    const slowScroll = now - lastScrollEvent < 180 && Math.abs(scrollVel) > 0.05 && mode !== "run" && !dragging && !reduced;

    let moving = false;
    let running = mode === "run";

    if (dragging) {
      setMode("held");
      dir = "down";
      frameClock += dt * 10;
      frame = 3 + (Math.floor(frameClock) % 2);
      if (Math.random() < 0.08) sweat();
      if (!bubble.classList.contains("is-on")) say(pick(LINES.held), 1500);
    } else if (slowScroll) {
      dir = scrollVel > 0 ? "down" : "up";
      const step = Math.min(120, Math.abs(scrollVel) * 260) * dt * Math.sign(scrollVel);
      y += step;
      tx = x; ty = y;
      if (mode !== "walk") setMode("walk");
      moving = true;
      frameClock += dt * 8;
    } else if (mouseNear && !busy) {
      // fica parado olhando pro mouse
      if (mode === "walk" || mode === "sit") setMode("idle");
      faceToward(mouseX, mouseY);
      if (root.dataset.goal === "greet") {
        root.dataset.goal = "";
        say(pick(LINES.greetMouse), 2000);
      }
      nextDecision = Math.max(nextDecision, now + 2500);
    } else {
      const dx = tx - x, dy = ty - y;
      const dist = Math.hypot(dx, dy);
      const canMove = mode === "walk" || mode === "run";
      if (canMove && dist > 3) {
        const speed = running ? 900 : 70;
        const s = Math.min(dist, speed * dt);
        x += (dx / dist) * s;
        y += (dy / dist) * s;
        if (!running) dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        moving = true;
        frameClock += dt * (running ? 16 : 6);
        if (running && Math.random() < 0.35) dust();
        if (running && Math.random() < 0.22) sweat();
      } else if (canMove) {
        if (running) { setMode("tired", 1500); dir = "down"; say(pick(LINES.tired), 1500); }
        else {
          setMode("idle");
          if (root.dataset.goal === "greet") { faceToward(mouseX, mouseY); say(pick(LINES.greetMouse), 2000); root.dataset.goal = ""; }
        }
      }
      if ((mode === "idle" || mode === "sit") && now > nextDecision) decide(now);
    }

    // sono depois de muito tempo sem nada acontecer
    const quiet = now - Math.max(lastInteraction, mouseMoved, lastScrollEvent);
    if ((mode === "idle" || mode === "sit") && quiet > 30000 && !mouseNear) {
      setMode("sleep");
      dir = "down";
      say(pick(LINES.sleep), 600000);
    }

    // escolhe o quadro do sprite
    if (dragging) {
      // já definido
    } else if (moving) {
      const panic = running && (dir === "down" || dir === "up");
      frame = (panic ? 3 : 1) + (Math.floor(frameClock) % 2);
    } else if (mode === "dance") {
      frameClock += dt * 6;
      dir = ["down", "right", "up", "left"][Math.floor(frameClock) % 4];
      frame = 1 + (Math.floor(frameClock * 2) % 2);
    } else {
      frame = 0; // totalmente parado
    }

    x = Math.max(0, Math.min(window.innerWidth - W, x));
    y = Math.max(64, Math.min(window.innerHeight - H, y));
    root.classList.toggle("edge-right", x > window.innerWidth - W - 110);
    root.classList.toggle("edge-left", x < 110);
    root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    sprite.style.backgroundPosition = `${-frame * FRAME_W}px ${-ROW[dir] * FRAME_H}px`;
    requestAnimationFrame(tick);
  };

  setTimeout(() => { if (!hidden) say(pick(LINES.hello)); }, 1800);
  requestAnimationFrame(tick);
}
