// Reels: tocam sozinhos (sem som) quando aparecem na tela, um de cada vez.
document.querySelectorAll(".reel").forEach((reel) => {
  const video = reel.querySelector("video");
  const play = reel.querySelector(".reel-play");
  const sound = reel.querySelector(".reel-sound");

  const update = () => {
    play.textContent = video.paused ? "▶" : "❚❚";
    play.setAttribute("aria-label", video.paused ? "Reproduzir vídeo" : "Pausar vídeo");
    sound.textContent = video.muted ? "🔇" : "🔊";
    sound.setAttribute("aria-label", video.muted ? "Ativar som" : "Silenciar");
  };

  video.addEventListener("play", () => {
    document.querySelectorAll(".reel video").forEach((v) => { if (v !== video) v.pause(); });
    update();
  });
  video.addEventListener("pause", update);

  play.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    if (video.paused) video.play();
    update();
  });

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    update();
  }, { threshold: [0, 0.6] }).observe(video);
});

// Vídeo de fundo: tenta tocar de novo se o celular bloquear o autoplay.
const hero = document.querySelector(".hero-video");
if (hero) document.addEventListener("pointerdown", () => hero.play().catch(() => {}), { once: true });

// Intro: mostra o vídeo com o logo e depois abre a página.
const intro = document.getElementById("intro");
if (intro) {
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    intro.classList.add("out");
    document.body.classList.remove("intro-on");
    if (hero) hero.play().catch(() => {});
    setTimeout(() => intro.remove(), 1100);
  };
  setTimeout(close, 4200);
  intro.querySelector(".intro-skip").addEventListener("click", close);
  intro.querySelector("video").addEventListener("ended", close);
}

// Menu do celular
const header = document.querySelector(".topbar");
const menuBtn = document.querySelector(".menu-btn");
menuBtn.addEventListener("click", () => {
  const open = header.classList.toggle("menu-open");
  menuBtn.setAttribute("aria-expanded", open);
});
document.querySelectorAll(".nav-links a").forEach((a) =>
  a.addEventListener("click", () => {
    header.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Elementos aparecem ao rolar a página
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    revealObs.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  revealObs.observe(el);
});

// Números que sobem ao aparecer
const countObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    countObs.unobserve(e.target);
    const el = e.target;
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 1600, 1);
      const v = end * (1 - Math.pow(1 - t, 3));
      el.textContent = dec ? v.toFixed(dec).replace(".", ",") : Math.round(v).toLocaleString("pt-BR");
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}, { threshold: 0.5 });
document.querySelectorAll("[data-count]").forEach((el) => countObs.observe(el));

// ===== Calculadora de combo =====
const svcs = [...document.querySelectorAll(".svc")];
const fmt = (n) => "R$ " + n;
function selected() { return svcs.filter((b) => b.getAttribute("aria-pressed") === "true"); }
function calc() {
  const sel = selected();
  const kinds = sel.map((b) => b.dataset.kind);
  const sum = sel.reduce((t, b) => t + Number(b.dataset.price), 0);
  const combo = kinds.includes("cut") && kinds.includes("barba");
  const discount = (combo ? 10 : 0) + (combo && kinds.includes("sobr") ? 5 : 0);
  document.getElementById("total").textContent = fmt(sum - discount);
  document.getElementById("saving").textContent = discount ? `Você economiza R$ ${discount} no combo` : "";
  return { sel, total: sum - discount };
}
svcs.forEach((b) => b.addEventListener("click", () => {
  const on = b.getAttribute("aria-pressed") !== "true";
  // só um tipo de corte por vez
  if (on && b.dataset.kind === "cut") svcs.filter((o) => o !== b && o.dataset.kind === "cut").forEach((o) => o.setAttribute("aria-pressed", "false"));
  b.setAttribute("aria-pressed", on);
  calc();
  updateBooking();
}));

// ===== Horário de Foz do Iguaçu (Brasília) =====
const HOURS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [8, 17] }; // 0 = domingo
const LUNCH = [12, 13];
function brNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t).value;
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dow: days[g("weekday")], h: Number(g("hour")), m: Number(g("minute")), date: new Date(Number(g("year")), Number(g("month")) - 1, Number(g("day"))) };
}
function updateStatus() {
  const el = document.getElementById("status");
  const txt = document.getElementById("status-text");
  const { dow, h, m } = brNow();
  const t = h + m / 60;
  const range = HOURS[dow];
  let open = false, msg = "Fechado agora";
  if (range && t >= range[0] && t < range[1]) {
    if (t >= LUNCH[0] && t < LUNCH[1]) msg = "Pausa para almoço · volta às 13h";
    else { open = true; msg = `Aberto agora · fecha às ${range[1]}h`; }
  } else if (range && t < range[0]) msg = `Fechado agora · abre hoje às ${range[0]}h`;
  else msg = "Fechado agora · abre " + (dow === 6 ? "segunda às 9h" : dow === 5 ? "amanhã às 8h" : "amanhã às 9h");
  if (dow === 0) msg = "Fechado hoje · abre segunda às 9h";
  el.className = "status " + (open ? "open" : "closed");
  txt.textContent = msg;
}
updateStatus();
setInterval(updateStatus, 60000);

// ===== Montar reserva =====
const booking = { barber: "", day: null, time: "" };
const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const dayFull = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const dayBox = document.getElementById("book-day");
const timeBox = document.getElementById("book-time");

function pick(box, btn) {
  box.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === btn));
}
document.querySelectorAll("#book-barber .chip").forEach((c) => c.addEventListener("click", () => {
  booking.barber = c.dataset.v; pick(c.parentElement, c); updateBooking();
}));

(function buildDays() {
  const now = brNow();
  let d = new Date(now.date), added = 0;
  while (added < 6) {
    const dow = d.getDay();
    const range = HOURS[dow];
    const isToday = d.getTime() === now.date.getTime();
    if (range && !(isToday && now.h >= range[1] - 1)) {
      const date = new Date(d);
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip";
      b.innerHTML = `${isToday ? "Hoje" : dayNames[dow]}<small>${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}</small>`;
      b.addEventListener("click", () => { booking.day = { date, dow, isToday }; booking.time = ""; pick(dayBox, b); buildTimes(); updateBooking(); });
      dayBox.appendChild(b);
      added++;
    }
    d.setDate(d.getDate() + 1);
  }
})();

function buildTimes() {
  timeBox.innerHTML = "";
  const [start, end] = HOURS[booking.day.dow];
  const now = brNow();
  for (let h = start; h < end; h++) {
    if (h >= LUNCH[0] && h < LUNCH[1]) continue;
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = `${String(h).padStart(2, "0")}:00`;
    if (booking.day.isToday && h <= now.h) b.disabled = true;
    b.addEventListener("click", () => { booking.time = b.textContent; pick(timeBox, b); updateBooking(); });
    timeBox.appendChild(b);
  }
}

const nameInput = document.getElementById("book-name");
nameInput.addEventListener("input", updateBooking);

function updateBooking() {
  const { sel, total } = calc();
  const svcBox = document.getElementById("book-services");
  svcBox.innerHTML = sel.length
    ? `<strong>${sel.map((b) => b.dataset.name).join(" + ")}</strong> · ${fmt(total)} <a href="#precos">alterar</a>`
    : `Nenhum serviço escolhido. <a href="#precos">Escolher na tabela de preços</a>`;

  const missing = [];
  if (!booking.barber) missing.push("barbeiro");
  if (!booking.day) missing.push("dia");
  if (!booking.time) missing.push("horário");
  const send = document.getElementById("book-send");
  const note = document.getElementById("book-missing");
  send.classList.toggle("disabled", missing.length > 0);
  note.textContent = missing.length ? "Falta escolher: " + missing.join(", ") + "." : "Tudo pronto! Toque para enviar.";

  if (!missing.length) {
    const d = booking.day.date;
    const dia = `${booking.day.isToday ? "hoje" : dayFull[booking.day.dow]} (${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")})`;
    const nome = nameInput.value.trim();
    const lines = [
      `Olá! ${nome ? "Sou " + nome + " e g" : "G"}ostaria de agendar:`,
      sel.length ? `✂️ Serviço: ${sel.map((b) => b.dataset.name).join(" + ")} (${fmt(total)})` : "✂️ Serviço: a combinar",
      `💈 Barbeiro: ${booking.barber}`,
      `📅 Dia: ${dia}`,
      `🕐 Horário: ${booking.time}`,
    ];
    send.href = "https://wa.me/5545988355865?text=" + encodeURIComponent(lines.join("\n"));
  } else send.href = "#";
}
updateBooking();

// ===== Antes e depois =====
const ba = document.getElementById("ba");
if (ba) {
  const range = ba.querySelector("input");
  range.addEventListener("input", () => ba.style.setProperty("--pos", range.value + "%"));
}

// ===== Barra fixa: aparece depois do início =====
const cta = document.querySelector(".sticky-cta");
const heroSec = document.getElementById("inicio");
const agendar = document.getElementById("agendar");
let pastHero = false, inBooking = false;
const toggleCta = () => cta.classList.toggle("show", pastHero && !inBooking);
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; toggleCta(); }).observe(heroSec);
new IntersectionObserver(([e]) => { inBooking = e.isIntersecting; toggleCta(); }, { threshold: 0.1 }).observe(agendar);
