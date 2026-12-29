(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------
     1. Подстановка текстов и фотографий из content.js
     ------------------------------------------------------------------- */
  function hydrateContent() {
    if (typeof SITE_CONTENT === "undefined") return;

    document.title = SITE_CONTENT.pageTitle;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el && typeof value === "string") el.textContent = value;
    };

    // Главный экран
    setText("hero-badge", SITE_CONTENT.hero.badge);
    setText("hero-title", SITE_CONTENT.hero.title);
    const heroSubtitle = document.getElementById("hero-subtitle");
    if (heroSubtitle) {
      if (SITE_CONTENT.hero.subtitle && SITE_CONTENT.hero.subtitle.trim()) {
        heroSubtitle.textContent = SITE_CONTENT.hero.subtitle;
        heroSubtitle.style.display = "";
      } else {
        heroSubtitle.style.display = "none";
      }
    }

    const heroPhoto = document.getElementById("hero-photo");
    const heroFrame = heroPhoto?.closest(".hero-photo-frame");
    if (heroPhoto && heroFrame) {
      heroPhoto.alt = SITE_CONTENT.hero.photoAlt;
      heroPhoto.src = SITE_CONTENT.hero.photo;
      heroFrame.addEventListener("click", () => {
        openLightbox(0);
      });
    }

    // Письмо
    setText("letter-title", SITE_CONTENT.letter.title);
    setText("letter-signature", SITE_CONTENT.letter.signature);
    const letterBody = document.getElementById("letter-body");
    if (letterBody) {
      letterBody.innerHTML = "";
      SITE_CONTENT.letter.paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        letterBody.appendChild(p);
      });
    }

    // Галерея (без подписей — чистые фото)
    setText("gallery-title", SITE_CONTENT.gallery.title);
    setText("gallery-subtitle", SITE_CONTENT.gallery.subtitle);
    const galleryGrid = document.getElementById("gallery-grid");
    if (galleryGrid) {
      galleryGrid.innerHTML = "";
      SITE_CONTENT.gallery.photos.forEach((item, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "gallery-item" + (item.featured ? " is-featured" : "");
        card.setAttribute("aria-label", `Открыть фото ${index + 2}`);

        const media = document.createElement("div");
        media.className = "gallery-media";

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = "Наше фото";
        img.loading = "lazy";
        img.decoding = "async";
        if (item.position) img.style.objectPosition = item.position;

        media.appendChild(img);
        card.appendChild(media);

        card.addEventListener("click", () => {
          openLightbox(index + 1);
        });

        galleryGrid.appendChild(card);
      });
    }

    // Пожелания
    setText("wishes-title", SITE_CONTENT.wishes.title);
    const wishesGrid = document.getElementById("wishes-grid");
    if (wishesGrid) {
      wishesGrid.innerHTML = "";
      SITE_CONTENT.wishes.items.forEach((wish) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wish-card";
        btn.setAttribute("aria-expanded", "false");

        const icon = document.createElement("span");
        icon.className = "wish-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = wish.icon;

        const content = document.createElement("span");
        content.className = "wish-content";

        const title = document.createElement("span");
        title.className = "wish-title";
        title.textContent = wish.title;

        const hint = document.createElement("span");
        hint.className = "wish-hint";
        hint.textContent = "Нажми, чтобы открыть";

        const text = document.createElement("span");
        text.className = "wish-text";
        text.textContent = wish.text;

        content.appendChild(title);
        content.appendChild(hint);
        content.appendChild(text);
        btn.appendChild(icon);
        btn.appendChild(content);

        btn.addEventListener("click", () => {
          const isOpen = btn.classList.toggle("is-open");
          btn.setAttribute("aria-expanded", String(isOpen));
        });

        wishesGrid.appendChild(btn);
      });
    }

    // Финал и подвал
    setText("finale-title", SITE_CONTENT.finale.title);
    setText("finale-text", SITE_CONTENT.finale.text);
    setText("confetti-btn", SITE_CONTENT.finale.buttonText);
    setText("footer-text", SITE_CONTENT.footer);
  }

  /* -------------------------------------------------------------------
     2. Удобный лайтбокс (стрелки, свайпы на телефоне, клавиатура)
     ------------------------------------------------------------------- */
  const allPhotos = [
    SITE_CONTENT?.hero?.photo || "images/hero.jpg",
    ...(SITE_CONTENT?.gallery?.photos?.map((p) => p.src) || []),
  ];
  let currentPhotoIndex = 0;

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  function showPhoto(index) {
    if (!allPhotos.length || !lightboxImg) return;
    currentPhotoIndex = (index + allPhotos.length) % allPhotos.length;
    lightboxImg.src = allPhotos[currentPhotoIndex];
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentPhotoIndex + 1} / ${allPhotos.length}`;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showPhoto(typeof index === "number" ? index : 0);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
  }

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", (e) => {
    e.stopPropagation();
    showPhoto(currentPhotoIndex - 1);
  });
  lightboxNext?.addEventListener("click", (e) => {
    e.stopPropagation();
    showPhoto(currentPhotoIndex + 1);
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showPhoto(currentPhotoIndex - 1);
    else if (e.key === "ArrowRight") showPhoto(currentPhotoIndex + 1);
  });

  // Свайпы влево/вправо на телефоне
  let touchStartX = 0;
  let touchEndX = 0;
  lightbox?.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );
  lightbox?.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 45) {
        if (diff < 0) showPhoto(currentPhotoIndex + 1);
        else showPhoto(currentPhotoIndex - 1);
      }
    },
    { passive: true }
  );

  /* -------------------------------------------------------------------
     2.5. Счётчик, сколько мы вместе (с 10 августа 2026 года)
     ------------------------------------------------------------------- */
  function initTogetherCounter() {
    const start = new Date(2026, 7, 10, 0, 0, 0); // 10 августа 2026 (месяц 7 = август)
    const dEl = document.getElementById("t-days");
    const hEl = document.getElementById("t-hours");
    const mEl = document.getElementById("t-mins");
    const sEl = document.getElementById("t-secs");
    const dlEl = document.getElementById("t-days-label");
    const hlEl = document.getElementById("t-hours-label");
    const mlEl = document.getElementById("t-mins-label");
    const slEl = document.getElementById("t-secs-label");
    if (!dEl || !hEl || !mEl || !sEl) return;

    function plural(n, one, few, many) {
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return one;
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
      return many;
    }

    function update() {
      const diffMs = Math.max(0, Date.now() - start.getTime());
      const totalSecs = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      dEl.textContent = String(days);
      hEl.textContent = String(hours).padStart(2, "0");
      mEl.textContent = String(mins).padStart(2, "0");
      sEl.textContent = String(secs).padStart(2, "0");

      if (dlEl) dlEl.textContent = plural(days, "день", "дня", "дней");
      if (hlEl) hlEl.textContent = plural(hours, "час", "часа", "часов");
      if (mlEl) mlEl.textContent = plural(mins, "минута", "минуты", "минут");
      if (slEl) slEl.textContent = plural(secs, "секунда", "секунды", "секунд");
    }

    update();
    setInterval(update, 1000);
  }

  /* -------------------------------------------------------------------
     3. Плавная прокрутка от кнопки "Листай ниже"
     ------------------------------------------------------------------- */
  document.getElementById("scroll-down-btn")?.addEventListener("click", () => {
    document.getElementById("letter-section")?.scrollIntoView({ behavior: "smooth" });
  });

  /* -------------------------------------------------------------------
     4. Плавное появление блоков при прокрутке
     ------------------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------------------
     5. Плавные качественные снежинки (предварительно отрисованные спрайты
        + delta-time физика = стабильные 60/120 fps без лагов на телефонах)
     ------------------------------------------------------------------- */
  function createSnowSprites() {
    const sprites = [];

    // 0: Объёмный снежок с чёткой мягкой обводкой, чтобы хорошо было видно на розовом
    {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(28, 26, 3, 32, 32, 26);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.98)");
      grad.addColorStop(0.76, "rgba(218,176,204,0.82)");
      grad.addColorStop(1, "rgba(218,176,204,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      sprites.push({ canvas: c, rotate: false });
    }

    // 1: Объёмная 6-лучевая снежинка (вариант А)
    {
      const c = document.createElement("canvas");
      c.width = 80;
      c.height = 80;
      const g = c.getContext("2d");
      g.translate(40, 40);
      g.shadowColor = "rgba(155, 76, 118, 0.62)";
      g.shadowBlur = 5;
      g.strokeStyle = "rgba(255,255,255,1)";
      g.lineCap = "round";
      g.lineWidth = 3.8;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -30);
        g.moveTo(0, -17);
        g.lineTo(-8.5, -24.5);
        g.moveTo(0, -17);
        g.lineTo(8.5, -24.5);
        g.moveTo(0, -10);
        g.lineTo(-5, -15);
        g.moveTo(0, -10);
        g.lineTo(5, -15);
        g.stroke();
        g.restore();
      }
      sprites.push({ canvas: c, rotate: true });
    }

    // 2: Пушистая снежинка с бусинками (вариант Б)
    {
      const c = document.createElement("canvas");
      c.width = 80;
      c.height = 80;
      const g = c.getContext("2d");
      g.translate(40, 40);
      g.shadowColor = "rgba(155, 76, 118, 0.58)";
      g.shadowBlur = 5;
      g.strokeStyle = "rgba(255,255,255,1)";
      g.fillStyle = "rgba(255,255,255,1)";
      g.lineCap = "round";
      g.lineWidth = 3.4;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -27);
        g.moveTo(0, -14);
        g.lineTo(-7.5, -20);
        g.moveTo(0, -14);
        g.lineTo(7.5, -20);
        g.stroke();
        g.beginPath();
        g.arc(0, -29, 3, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      sprites.push({ canvas: c, rotate: true });
    }

    // 3: Яркая снежная искорка
    {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const g = c.getContext("2d");
      g.translate(32, 32);
      g.shadowColor = "rgba(155, 76, 118, 0.56)";
      g.shadowBlur = 5;
      g.fillStyle = "rgba(255,255,255,1)";
      g.beginPath();
      g.moveTo(0, -22);
      g.quadraticCurveTo(3.5, -3.5, 22, 0);
      g.quadraticCurveTo(3.5, 3.5, 0, 22);
      g.quadraticCurveTo(-3.5, 3.5, -22, 0);
      g.quadraticCurveTo(-3.5, -3.5, 0, -22);
      g.fill();
      sprites.push({ canvas: c, rotate: true });
    }

    return sprites;
  }

  function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    const toggleBtn = document.getElementById("snow-toggle");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    const sprites = createSnowSprites();
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let lastTime = 0;
    let enabled = !prefersReducedMotion;

    function makeFlake(randomY) {
      const depth = 0.35 + Math.random() * 0.65; // глубина для эффекта параллакса
      const roll = Math.random();
      let spriteIndex = 0;
      if (roll > 0.72) spriteIndex = 1;
      else if (roll > 0.48) spriteIndex = 2;
      else if (roll > 0.36) spriteIndex = 3;

      const baseSize = spriteIndex === 0 ? 18 : 30;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -48,
        size: baseSize * (0.75 + depth * 0.95),
        speedY: (38 + Math.random() * 44) * depth, // пикселей в секунду
        swayAmp: (12 + Math.random() * 18) * depth,
        swayFreq: 0.55 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.0,
        alpha: 0.78 + depth * 0.22,
        sprite: sprites[spriteIndex],
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(88, Math.max(52, Math.floor(width / 9)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    }

    function frame(now) {
      if (!enabled) {
        rafId = null;
        return;
      }

      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swayFreq * dt;
        f.y += f.speedY * dt;
        f.x += Math.sin(f.phase) * f.swayAmp * dt;
        if (f.sprite.rotate) f.rot += f.rotSpeed * dt;

        if (f.y > height + 36) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x > width + 36) f.x = -32;
        if (f.x < -36) f.x = width + 32;

        ctx.globalAlpha = f.alpha;
        if (f.sprite.rotate) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(f.sprite.canvas, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(f.sprite.canvas, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    }

    function syncButton() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-off", !enabled);
      toggleBtn.setAttribute("aria-pressed", String(enabled));
    }

    toggleBtn?.addEventListener("click", () => {
      enabled = !enabled;
      syncButton();
      if (enabled) {
        lastTime = 0;
        if (!rafId) rafId = requestAnimationFrame(frame);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
      }
    });

    // Не тратим батарею и ресурсы, если вкладка свёрнута
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (enabled && !rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(frame);
      }
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });

    resize();
    syncButton();
    if (enabled) rafId = requestAnimationFrame(frame);
  }

  /* -------------------------------------------------------------------
     6. Конфетти в нежных розово-золотых оттенках
     ------------------------------------------------------------------- */
  function initConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const button = document.getElementById("confetti-btn");
    const toast = document.getElementById("confetti-toast");
    if (!canvas || !canvas.getContext || !button) return;

    const ctx = canvas.getContext("2d");
    const colors = ["#ff7aa8", "#ffb6d1", "#ffd166", "#ffffff", "#d8b4f8", "#f4a261"];
    let particles = [];
    let rafId = null;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let clickCount = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst() {
      const originX = width / 2;
      const originY = height * 0.68;
      const amount = 90;

      for (let i = 0; i < amount; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
        const speed = 280 + Math.random() * 440;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          size: 6 + Math.random() * 6,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          gravity: 560 + Math.random() * 200,
          life: 1,
          decay: 0.45 + Math.random() * 0.35,
        });
      }

      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      particles = particles.filter((p) => p.life > 0);

      for (const p of particles) {
        const drag = Math.pow(0.45, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        p.life -= p.decay * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    }

    button.addEventListener("click", () => {
      if (!prefersReducedMotion) burst();

      const messages = SITE_CONTENT?.finale?.toastMessages || [];
      if (toast && messages.length > 0) {
        toast.textContent = messages[clickCount % messages.length];
        clickCount += 1;
      }
    });

    window.addEventListener("resize", resize);
    resize();
  }

  hydrateContent();
  initTogetherCounter();
  initReveal();
  initSnow();
  initConfetti();
})();
