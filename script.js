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
        openLightbox(SITE_CONTENT.hero.photo, SITE_CONTENT.hero.photoAlt);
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

    // Галерея
    setText("gallery-title", SITE_CONTENT.gallery.title);
    setText("gallery-subtitle", SITE_CONTENT.gallery.subtitle);
    const galleryGrid = document.getElementById("gallery-grid");
    if (galleryGrid) {
      galleryGrid.innerHTML = "";
      SITE_CONTENT.gallery.photos.forEach((item) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "gallery-item" + (item.featured ? " is-featured" : "");

        const media = document.createElement("div");
        media.className = "gallery-media";

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || "Фото Леры";
        img.loading = "lazy";
        img.decoding = "async";
        if (item.position) img.style.objectPosition = item.position;

        media.appendChild(img);
        card.appendChild(media);

        if (item.caption) {
          const caption = document.createElement("span");
          caption.className = "gallery-caption";
          caption.textContent = item.caption;
          card.appendChild(caption);
        }

        card.addEventListener("click", () => {
          openLightbox(item.src, item.caption || "");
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
     2. Лайтбокс для фотографий
     ------------------------------------------------------------------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Фотография";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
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
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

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

    // 0: Мягкое заметное снежное пятнышко с лёгкой тенью для контраста на розовом
    {
      const c = document.createElement("canvas");
      c.width = 56;
      c.height = 56;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(28, 28, 3, 28, 28, 24);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.55, "rgba(255,255,255,0.92)");
      grad.addColorStop(0.82, "rgba(235,212,232,0.45)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 56, 56);
      sprites.push({ canvas: c, rotate: false });
    }

    // 1: Выразительная 6-лучевая снежинка (вариант А)
    {
      const c = document.createElement("canvas");
      c.width = 72;
      c.height = 72;
      const g = c.getContext("2d");
      g.translate(36, 36);
      g.shadowColor = "rgba(182, 108, 146, 0.55)";
      g.shadowBlur = 4;
      g.strokeStyle = "rgba(255,255,255,1)";
      g.lineCap = "round";
      g.lineWidth = 3.2;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -27);
        g.moveTo(0, -15);
        g.lineTo(-7.5, -22);
        g.moveTo(0, -15);
        g.lineTo(7.5, -22);
        g.moveTo(0, -9);
        g.lineTo(-4.5, -13.5);
        g.moveTo(0, -9);
        g.lineTo(4.5, -13.5);
        g.stroke();
        g.restore();
      }
      sprites.push({ canvas: c, rotate: true });
    }

    // 2: Пушистая снежинка с бусинками (вариант Б)
    {
      const c = document.createElement("canvas");
      c.width = 72;
      c.height = 72;
      const g = c.getContext("2d");
      g.translate(36, 36);
      g.shadowColor = "rgba(182, 108, 146, 0.5)";
      g.shadowBlur = 4;
      g.strokeStyle = "rgba(255,255,255,1)";
      g.fillStyle = "rgba(255,255,255,1)";
      g.lineCap = "round";
      g.lineWidth = 2.8;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -24);
        g.moveTo(0, -13);
        g.lineTo(-6.5, -18);
        g.moveTo(0, -13);
        g.lineTo(6.5, -18);
        g.stroke();
        g.beginPath();
        g.arc(0, -26, 2.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      sprites.push({ canvas: c, rotate: true });
    }

    // 3: Яркая снежная искорка
    {
      const c = document.createElement("canvas");
      c.width = 56;
      c.height = 56;
      const g = c.getContext("2d");
      g.translate(28, 28);
      g.shadowColor = "rgba(188, 118, 152, 0.48)";
      g.shadowBlur = 4;
      g.fillStyle = "rgba(255,255,255,1)";
      g.beginPath();
      g.moveTo(0, -20);
      g.quadraticCurveTo(3, -3, 20, 0);
      g.quadraticCurveTo(3, 3, 0, 20);
      g.quadraticCurveTo(-3, 3, -20, 0);
      g.quadraticCurveTo(-3, -3, 0, -20);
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

      const baseSize = spriteIndex === 0 ? 15 : 26;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -40,
        size: baseSize * (0.72 + depth * 0.95),
        speedY: (34 + Math.random() * 40) * depth, // пикселей в секунду
        swayAmp: (10 + Math.random() * 16) * depth,
        swayFreq: 0.55 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.95,
        alpha: 0.68 + depth * 0.32,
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

      const count = Math.min(72, Math.max(42, Math.floor(width / 10)));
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
  initReveal();
  initSnow();
  initConfetti();
})();
