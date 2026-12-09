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
