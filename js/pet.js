/**
 * MASCOTES DO SITE
 *  - BEVI (a Sona do Bevilax)
 *  - RUSSEL & CLAIR (o casal de mãos dadas)
 *
 * Cada mascote vive sozinho: anda pela tela, para, olha em volta, senta, dorme.
 * - Mouse perto: ele para e olha pra você (não foge).
 * - Rolando devagar: anda junto. Rolando rápido: sai correndo desesperado.
 * - Dá pra pegar e arrastar com o mouse.
 * - Clique pra conversar.
 * - Quando o Bevi e o casal se encontram, eles param e conversam entre si.
 * - Digite "bevilax" no teclado: todo mundo dança.
 *
 * Sprites: linhas = frente, costas, esquerda, direita
 *          colunas = parado, passo A, passo B, correndo A, correndo B
 */

const ROW = { down: 0, up: 1, left: 2, right: 3 };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// FALAS
// ---------------------------------------------------------------------------
const BEVI_LINES = {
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
  promo: ["saiu a Nova Beast Reindeer! 🦌", "já viu minha rena nova? 🎄", "lançamento na loja! 🛍️"],
  runDown: ["AAAAH!", "calma, calma!", "pera aí!!"],
  runUp: ["volta volta volta!", "ué, subiu?!", "espera eu!"],
  tired: ["ufa... 😮‍💨", "que corrida...", "me deixa respirar"],
  held: ["me solta!! 😱", "ei ei ei!", "tô voando!"],
  dropped: ["ufa, chão firme", "não faz mais isso 😤", "tontinho..."],
  wake: ["hã? tô acordado!", "não tava dormindo não"],
  dance: ["é o BEVILAX! 🕺", "sabe a senha, hein 😎"],
  sections: {
    galeria: ["essas fotos ficaram brabas", "olha eu aí! 📸"],
    redes: ["me segue em todas! 🙏", "o Discord é o melhor lugar"],
    "nova-trackers": ["usa meu cupomzinho? 🥺", "por favorzinho... cupom BEVILAX 🥺👉👈", "usa meu cupom, vai 🥺"],
    contato: ["manda um salve!", "bora fazer uma parceria?"],
    sobre: ["essa é a minha história", "prazer, Bevilax!"],
    loja: ["olha minha rena nova! 🦌", "Nova Beast Reindeer saiu! 🎄", "compra a rena, vai 🥺🦌"],
  },
};

// No casal, "R:" é o Russel e "C:" é a Clair
const DUO_LINES = {
  hello: ["R: eae! 🖤", "C: oiii 💕", "C: bem-vindo! ✨"],
  greetMouse: ["C: olha, alguém! 👀", "R: e aí, beleza?", "C: oi oi 💕"],
  poke: [
    "C: ei! a gente tá passeando 😤",
    "R: cuidado com o chapéu, mano",
    "C: já viu a galeria? é linda!",
    "R: segue o Bevilax aí 👊",
    "C: hihi, cócegas!",
  ],
  annoyed: ["R: para, pô 😤", "C: assim não dá! 💢"],
  thinking: ["C: tô com fome...", "R: hmm...", "C: 🎵 lalala", "R: que site daora"],
  promo: ["C: viu a rena nova do Bevi? 🦌", "R: a loja na Jinxxy tá braba"],
  runDown: ["C: AAAAH! 😱", "R: CORRE, CLAIR!", "C: me espera, Russel!"],
  runUp: ["R: volta volta!", "C: pra cimaaa!", "R: segura minha mão!"],
  tired: ["C: ufa... 😮‍💨", "R: cansei...", "C: nunca mais corro"],
  held: ["C: socorro!! 😱", "R: ei, solta a gente!", "C: tá alto demais!"],
  dropped: ["R: tá tudo bem, Clair?", "C: que susto... 💦", "R: que isso, mano"],
  wake: ["C: hã? já acordei!", "R: ...cinco minutinhos"],
  dance: ["C: dança comigo! 💃", "R: bora! 🕺"],
  // conversas entre os dois (cada item é uma conversa)
  chats: [
    ["C: Russel, vamos ver a galeria?", "R: bora, Clair"],
    ["C: você me ama? 💕", "R: claro que sim 🖤"],
    ["R: tá com fome?", "C: muito! 🍜", "R: depois a gente come"],
    ["C: que site lindo, né?", "R: o Bevilax caprichou"],
    ["R: segura firme minha mão", "C: sempre 💕"],
    ["C: viu a rena nova do Bevi? 🦌", "R: vi, ficou braba!"],
  ],
  sections: {
    galeria: ["C: que fotos lindas! 📸", "R: essa ficou boa demais"],
    loja: ["C: Russel, compra a rena pra mim? 🥺", "R: ...tá bom 🦌"],
    "nova-trackers": ["R: com full body a gente dança melhor", "C: usa o cupom BEVILAX! 💕"],
    redes: ["C: segue ele em tudo! 💕"],
  },
};

// Conversas quando o Bevi encontra o casal [quem fala, texto]
const MEETINGS = [
  [["bevi", "eae, casal! 👋"], ["duo", "C: oi, Bevi! 💕"], ["duo", "R: e aí, mano"]],
  [["duo", "C: Bevi! vem passear com a gente"], ["bevi", "bora! 😄"]],
  [["bevi", "vocês viram minha rena nova? 🦌"], ["duo", "C: vimos! é muito fofa 💕"], ["bevi", "😊"]],
  [["duo", "R: Bevi, cadê teu óculos?"], ["bevi", "tá na cara, ué 😎"], ["duo", "C: hihi"]],
  [["bevi", "vocês dois de novo de mãos dadas? 👀"], ["duo", "C: sempre! 💕"], ["duo", "R: 🖤"]],
  [["duo", "C: Bevi, você tá suado?"], ["bevi", "alguém rolou a página rápido demais 😮‍💨"]],
];

// ---------------------------------------------------------------------------
// FÁBRICA DE MASCOTE
// ---------------------------------------------------------------------------
function createPet(opts) {
  const { id, sprite, frameW, frameH, lines, startX } = opts;
  const storageKey = `bevilax_pet_hidden_${id}`;
  let hidden = false;
  try { hidden = localStorage.getItem(storageKey) === "1"; } catch {}
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const root = document.createElement("div");
  root.className = `bevi-pet pet-${id}`;
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = `
    <div class="bevi-bubble"></div>
    <div class="bevi-body"><div class="bevi-sprite"></div></div>
    <div class="bevi-shadow"></div>
    <button type="button" class="bevi-close" title="Esconder" tabindex="-1">×</button>
  `;
  document.body.appendChild(root);

  const showBtn = document.createElement("button");
  showBtn.type = "button";
  showBtn.className = `bevi-show show-${id}`;
  showBtn.title = `Chamar ${opts.name} de volta`;
  showBtn.setAttribute("aria-label", `Mostrar ${opts.name}`);
  showBtn.textContent = opts.showIcon;
  document.body.appendChild(showBtn);

  const bubble = root.querySelector(".bevi-bubble");
  const body = root.querySelector(".bevi-body");
  const spriteEl = root.querySelector(".bevi-sprite");

  const SCALE = window.innerWidth < 600 ? opts.scaleMobile : opts.scale;
  const W = frameW * SCALE;
  const H = frameH * SCALE;
  root.style.setProperty("--pet-scale", SCALE);
  root.style.setProperty("--frame-w", `${frameW}px`);
  root.style.setProperty("--frame-h", `${frameH}px`);
  spriteEl.style.backgroundImage = `url("${sprite}")`;

  const pet = {
    id, root, W, H,
    x: window.innerWidth * startX,
    y: window.innerHeight - H - 20,
    tx: 0, ty: 0,
    dir: "down",
    mode: "idle",
    hidden,
    talking: false,
  };
  pet.tx = pet.x; pet.ty = pet.y;

  let frame = 0, frameClock = 0, modeUntil = 0;
  let nextDecision = performance.now() + rand(2000, 4000);
  let lastInteraction = performance.now();
  let mouseX = -1e4, mouseY = -1e4, mouseMoved = 0, lastGreet = 0;
  let pokes = 0, pokeTimer = 0, bubbleTimer = 0;
  let lastSectionTalk = 0, lastNovaTalk = -1e9, inNova = false, lastSection = "";
  let lastScrollY = window.scrollY, lastScrollT = performance.now(), scrollVel = 0, lastScrollEvent = 0;
  let dragging = false, dragDX = 0, dragDY = 0, dragMoved = false;

  const cx = () => pet.x + W / 2;
  const cy = () => pet.y + H / 2;

  const say = (text, ms = 2600) => {
    // "R: ..." / "C: ..." vira o nome colorido de quem fala
    const m = /^([RC]): (.*)$/.exec(text);
    if (m) {
      const who = m[1] === "R" ? "Russel" : "Clair";
      bubble.innerHTML = `<b class="who who-${m[1]}">${who}</b> `;
      bubble.appendChild(document.createTextNode(m[2]));
    } else {
      bubble.textContent = text;
    }
    bubble.classList.add("is-on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-on"), ms);
  };
  pet.say = say;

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
      spawn("bevi-particle", cx(), pet.y + H * 0.3,
        { "--dx": `${rand(-55, 55)}px`, "--dy": `${rand(-100, -40)}px` }, 1000, pick(chars));
    }
  };
  pet.burst = burst;
  const dust = () => spawn("bevi-dust", cx() + rand(-W * 0.3, W * 0.3), pet.y + H - 4, {}, 600);
  const sweat = () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    spawn("bevi-sweat", cx() + side * W * 0.38, pet.y + H * 0.2, { "--dx": `${side * rand(14, 30)}px` }, 700);
  };

  const setMode = (m, ms = 0) => {
    pet.mode = m;
    modeUntil = ms ? performance.now() + ms : 0;
    root.dataset.mode = m;
  };
  pet.setMode = setMode;

  const faceToward = (px, py) => {
    const dx = px - cx(), dy = py - cy();
    pet.dir = Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  };
  pet.faceToward = faceToward;
  pet.center = () => ({ x: cx(), y: cy() });

  const walkTo = (nx, ny) => {
    pet.tx = Math.max(8, Math.min(window.innerWidth - W - 8, nx));
    pet.ty = Math.max(70, Math.min(window.innerHeight - H - 8, ny));
    setMode("walk");
  };
  pet.walkTo = walkTo;

  const wake = () => {
    if (pet.mode === "sleep") { setMode("idle"); say(pick(lines.wake)); }
  };

  // decide sozinho o que fazer
  const decide = (now) => {
    const r = Math.random();
    const mouseRecent = now - mouseMoved < 4000;
    const friend = opts.getFriend?.();
    if (friend && !friend.hidden && r < 0.12) {
      // vai até o amigo
      const f = friend.center();
      walkTo(f.x + (cx() < f.x ? -W - 30 : 30), f.y - H / 2);
      root.dataset.goal = "";
    } else if (mouseRecent && now - lastGreet > 20000 && r < 0.3) {
      lastGreet = now;
      const ang = Math.atan2(cy() - mouseY, cx() - mouseX);
      walkTo(mouseX + Math.cos(ang) * 80 - W / 2, mouseY + Math.sin(ang) * 80 - H / 2);
      root.dataset.goal = "greet";
    } else if (r < 0.65) {
      walkTo(pet.x + rand(-320, 320), pet.y + rand(-220, 220));
      root.dataset.goal = "";
    } else if (r < 0.8) {
      setMode("idle");
      pet.dir = pick(["left", "right", "down", "down"]);
      if (lines.chats && Math.random() < 0.5) {
        opts.playChat?.(pick(lines.chats));
      } else if (Math.random() < 0.35) {
        say(pick(Math.random() < 0.4 ? lines.promo : lines.thinking), 2400);
      }
    } else if (r < 0.9) {
      setMode("sit", rand(4000, 7000));
      pet.dir = "down";
    } else {
      setMode("idle");
      pet.dir = "down";
    }
    nextDecision = now + rand(2500, 6000);
  };

  // --- mouse ---
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    mouseMoved = performance.now();
    if (dragging) {
      dragMoved = true;
      pet.x = e.clientX - dragDX;
      pet.y = e.clientY - dragDY;
    }
  }, { passive: true });

  root.addEventListener("pointerenter", () => {
    if (!root.dataset.greeted) { root.dataset.greeted = "1"; say(pick(lines.hello)); }
  });

  body.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    dragDX = e.clientX - pet.x;
    dragDY = e.clientY - pet.y;
    body.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved) {
      setMode("tired", 1400);
      pet.dir = "down";
      say(pick(lines.dropped), 2000);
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
    if (inNova && id === "bevi") {
      navigator.clipboard?.writeText("BEVILAX").catch(() => {});
      say("copiei o cupom BEVILAX pra você! 🥺💗", 3000);
      burst(["💗", "🥺", "✦"], 8);
      return;
    }
    if (pokes >= 4) { say(pick(lines.annoyed)); burst(["💢", "😤"], 4); pokes = 0; }
    else { say(pick(lines.poke)); burst(id === "duo" ? ["💕", "🖤", "✦"] : ["❤", "✦", "♪"], 5); }
    setMode("idle");
    pet.dir = "down";
    nextDecision = performance.now() + 3500;
  });

  root.querySelector(".bevi-close").addEventListener("click", (e) => {
    e.stopPropagation();
    setHidden(true);
  });
  showBtn.addEventListener("click", () => { setHidden(false); say(pick(lines.hello)); });

  function setHidden(v) {
    pet.hidden = v;
    root.hidden = v;
    showBtn.classList.toggle("is-on", v);
    try { localStorage.setItem(storageKey, v ? "1" : "0"); } catch {}
    opts.onVisibility?.();
  }
  setHidden(hidden);

  pet.dance = () => {
    if (pet.hidden) return;
    setMode("dance", 2600);
    say(pick(lines.dance), 2600);
    burst(["✦", "★", "♪", "❤"], 10);
  };

  // --- rolagem ---
  window.addEventListener("scroll", () => {
    const now = performance.now();
    const dt = Math.max(16, now - lastScrollT);
    const v = (window.scrollY - lastScrollY) / dt;
    scrollVel = scrollVel * 0.5 + v * 0.5;
    lastScrollY = window.scrollY;
    lastScrollT = now;
    lastScrollEvent = now;
    if (pet.hidden || dragging || reduced) return;
    wake();
    if (Math.abs(scrollVel) > 1.6 && pet.mode !== "run") {
      const down = scrollVel > 0;
      pet.dir = down ? "down" : "up";
      setMode("run", 1500);
      pet.tx = pet.x;
      pet.ty = down ? window.innerHeight - H - 8 : 72;
      // o casal fala um pouco depois do Bevi pra não embolar
      setTimeout(() => say(pick(down ? lines.runDown : lines.runUp), 1400), id === "duo" ? 350 : 0);
    }
  }, { passive: true });

  // --- seções ---
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const sid = en.target.id;
      if (sid === "nova-trackers") inNova = en.isIntersecting;
      if (!en.isIntersecting || pet.hidden || pet.talking) return;
      const now = performance.now();
      if (sid === "nova-trackers" && id === "bevi" && now - lastNovaTalk > 15000) {
        lastNovaTalk = lastSectionTalk = now;
        lastSection = sid;
        setTimeout(() => {
          if (pet.mode === "run" || dragging) return;
          setMode("beg", 3800);
          pet.dir = "down";
          say(pick(lines.sections["nova-trackers"]), 3800);
          burst(["🥺", "💗", "✦"], 5);
        }, 700);
        return;
      }
      if (sid !== lastSection && now - lastSectionTalk > 9000 && pet.mode !== "run") {
        lastSection = sid;
        lastSectionTalk = now;
        // o casal comenta depois do Bevi
        setTimeout(() => {
          if (pet.mode !== "run" && !dragging && !pet.talking) say(pick(lines.sections[sid]));
        }, id === "duo" ? 3200 : 900);
      }
    });
  }, { threshold: 0.5 });
  Object.keys(lines.sections).forEach((sid) => { const el = document.getElementById(sid); if (el) io.observe(el); });

  window.addEventListener("resize", () => {
    pet.x = Math.min(pet.x, window.innerWidth - W);
    pet.y = Math.min(pet.y, window.innerHeight - H);
  });

  // --- loop ---
  let last = performance.now();
  pet.tick = (now) => {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    if (pet.hidden) return;

    if (modeUntil && now > modeUntil) {
      if (pet.mode === "run") { setMode("tired", 1500); pet.dir = "down"; say(pick(lines.tired), 1500); }
      else { setMode("idle"); nextDecision = now + rand(800, 2000); }
    }

    const mouseDist = Math.hypot(mouseX - cx(), mouseY - cy());
    const mouseNear = mouseDist < Math.max(110, W * 0.8) && now - mouseMoved < 3000;
    const busy = ["run", "tired", "dance", "beg", "sleep", "chat"].includes(pet.mode) || dragging;
    const slowScroll = now - lastScrollEvent < 180 && Math.abs(scrollVel) > 0.05 && pet.mode !== "run" && !dragging && !reduced;

    let moving = false;
    const running = pet.mode === "run";

    if (dragging) {
      setMode("held");
      pet.dir = "down";
      frameClock += dt * 10;
      frame = 3 + (Math.floor(frameClock) % 2);
      if (Math.random() < 0.08) sweat();
      if (!bubble.classList.contains("is-on")) say(pick(lines.held), 1500);
    } else if (slowScroll) {
      pet.dir = scrollVel > 0 ? "down" : "up";
      pet.y += Math.min(120, Math.abs(scrollVel) * 260) * dt * Math.sign(scrollVel);
      pet.tx = pet.x; pet.ty = pet.y;
      if (pet.mode !== "walk") setMode("walk");
      moving = true;
      frameClock += dt * 8;
    } else if (pet.mode === "chat") {
      // conversando: fica parado olhando pro amigo (definido de fora)
    } else if (mouseNear && !busy) {
      if (pet.mode === "walk" || pet.mode === "sit") setMode("idle");
      faceToward(mouseX, mouseY);
      if (root.dataset.goal === "greet") {
        root.dataset.goal = "";
        say(pick(lines.greetMouse), 2000);
      }
      nextDecision = Math.max(nextDecision, now + 2500);
    } else {
      const dx = pet.tx - pet.x, dy = pet.ty - pet.y;
      const dist = Math.hypot(dx, dy);
      const canMove = pet.mode === "walk" || pet.mode === "run";
      if (canMove && dist > 3) {
        const speed = running ? 900 : opts.walkSpeed;
        const s = Math.min(dist, speed * dt);
        pet.x += (dx / dist) * s;
        pet.y += (dy / dist) * s;
        if (!running) pet.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        moving = true;
        frameClock += dt * (running ? 16 : 6);
        if (running && Math.random() < 0.35) dust();
        if (running && Math.random() < 0.22) sweat();
      } else if (canMove) {
        if (running) { setMode("tired", 1500); pet.dir = "down"; say(pick(lines.tired), 1500); }
        else {
          setMode("idle");
          if (root.dataset.goal === "greet") { faceToward(mouseX, mouseY); say(pick(lines.greetMouse), 2000); root.dataset.goal = ""; }
        }
      }
      if ((pet.mode === "idle" || pet.mode === "sit") && now > nextDecision) decide(now);
    }

    const quiet = now - Math.max(lastInteraction, mouseMoved, lastScrollEvent);
    if ((pet.mode === "idle" || pet.mode === "sit") && quiet > 30000 && !mouseNear) {
      setMode("sleep");
      pet.dir = "down";
      say("zzz...", 600000);
    }

    if (dragging) {
      // já definido
    } else if (moving) {
      const panic = running && (pet.dir === "down" || pet.dir === "up");
      frame = (panic ? 3 : 1) + (Math.floor(frameClock) % 2);
    } else if (pet.mode === "dance") {
      frameClock += dt * 6;
      pet.dir = ["down", "right", "up", "left"][Math.floor(frameClock) % 4];
      frame = 1 + (Math.floor(frameClock * 2) % 2);
    } else {
      frame = 0;
    }

    pet.x = Math.max(0, Math.min(window.innerWidth - W, pet.x));
    pet.y = Math.max(64, Math.min(window.innerHeight - H, pet.y));
    root.classList.toggle("edge-right", pet.x + W / 2 > window.innerWidth - 120);
    root.classList.toggle("edge-left", pet.x + W / 2 < 120);
    root.style.transform = `translate3d(${pet.x.toFixed(1)}px, ${pet.y.toFixed(1)}px, 0)`;
    spriteEl.style.backgroundPosition = `${-frame * frameW}px ${-ROW[pet.dir] * frameH}px`;
  };

  pet.stopFor = (ms) => {
    setMode("chat");
    pet.talking = true;
    nextDecision = performance.now() + ms + 1500;
  };
  pet.release = () => {
    pet.talking = false;
    if (pet.mode === "chat") setMode("idle");
  };

  return pet;
}

// ---------------------------------------------------------------------------
// INICIALIZAÇÃO + INTERAÇÃO ENTRE OS MASCOTES
// ---------------------------------------------------------------------------
export function initPet() {
  if (window.__beviPet) return;
  window.__beviPet = true;

  let bevi, duo;
  let lastMeeting = -1e9;
  let duoChatting = false;

  const playChat = async (lines) => {
    if (duoChatting) return;
    duoChatting = true;
    for (const l of lines) {
      if (duo.mode === "run" || duo.hidden) break;
      duo.say(l, 2300);
      await wait(2300);
    }
    duoChatting = false;
  };

  bevi = createPet({
    id: "bevi",
    name: "o Bevi",
    showIcon: "🐺",
    sprite: "assets/pet/bevi-sprite.png",
    frameW: 144,
    frameH: 212,
    scale: 0.42,
    scaleMobile: 0.34,
    walkSpeed: 70,
    startX: 0.7,
    lines: BEVI_LINES,
    getFriend: () => duo,
  });

  duo = createPet({
    id: "duo",
    name: "Russel e Clair",
    showIcon: "💕",
    sprite: "assets/pet/duo-sprite.png",
    frameW: 270,
    frameH: 196,
    scale: 0.42,
    scaleMobile: 0.32,
    walkSpeed: 55,
    startX: 0.18,
    lines: DUO_LINES,
    getFriend: () => bevi,
    playChat,
  });

  // quando os dois se encontram, param e conversam
  const meet = async () => {
    lastMeeting = performance.now();
    const script = pick(MEETINGS);
    const total = script.length * 2300;
    bevi.stopFor(total);
    duo.stopFor(total);
    const b = bevi.center(), d = duo.center();
    bevi.faceToward(d.x, d.y);
    duo.faceToward(b.x, b.y);
    for (const [who, text] of script) {
      if (bevi.mode !== "chat" || duo.mode !== "chat") break;
      (who === "bevi" ? bevi : duo).say(text, 2300);
      await wait(2300);
    }
    if (Math.random() < 0.4) { bevi.burst(["❤", "✦"], 3); duo.burst(["💕", "✦"], 3); }
    bevi.release();
    duo.release();
  };

  // senha secreta: todo mundo dança
  let typed = "";
  window.addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-7);
    if (typed === "bevilax") { bevi.dance(); duo.dance(); }
  });

  const loop = (now) => {
    bevi.tick(now);
    duo.tick(now);

    if (!bevi.hidden && !duo.hidden && now - lastMeeting > 25000 && !duoChatting) {
      const b = bevi.center(), d = duo.center();
      const near = Math.hypot(b.x - d.x, b.y - d.y) < (bevi.W + duo.W) * 0.75;
      const calm = (m) => m === "idle" || m === "walk" || m === "sit";
      if (near && calm(bevi.mode) && calm(duo.mode)) meet();
    }
    requestAnimationFrame(loop);
  };

  setTimeout(() => { if (!bevi.hidden) bevi.say(pick(BEVI_LINES.hello)); }, 1800);
  setTimeout(() => { if (!duo.hidden) duo.say(pick(DUO_LINES.hello)); }, 3600);
  requestAnimationFrame(loop);
}
