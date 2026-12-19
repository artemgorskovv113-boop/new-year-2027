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
    setText("hero-subtitle", SITE_CONTENT.hero.subtitle);

    const heroPhoto = document.getElementById("hero-photo");
    const heroFrame = heroPhoto?.closest(".hero-photo-frame");
    const heroPlaceholder = document.getElementById("hero-placeholder");
    if (heroPlaceholder) {
      const label = heroPlaceholder.querySelector(".placeholder-label");
      const hint = heroPlaceholder.querySelector(".placeholder-hint");
      if (label) label.textContent = SITE_CONTENT.hero.photoPlaceholder;
      if (hint) hint.textContent = SITE_CONTENT.hero.photoHint;
    }
    if (heroPhoto && heroFrame) {
      heroPhoto.alt = SITE_CONTENT.hero.photoAlt;
      heroPhoto.addEventListener("error", () => {
        heroFrame.classList.add("is-missing");
      });
      heroPhoto.addEventListener("load", () => {
        heroFrame.classList.remove("is-missing");
      });
      heroPhoto.src = SITE_CONTENT.hero.photo;
      heroFrame.addEventListener("click", () => {
        if (!heroFrame.classList.contains("is-missing")) {
          openLightbox(SITE_CONTENT.hero.photo, SITE_CONTENT.hero.photoAlt);
        }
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
        card.className = "gallery-item" + (item.wide ? " is-wide" : "");

        const media = document.createElement("div");
        media.className = "gallery-media";

        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || item.placeholder || "Фотография";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => card.classList.add("is-missing"));
        img.addEventListener("load", () => card.classList.remove("is-missing"));

        const placeholder = document.createElement("div");
        placeholder.className = "photo-placeholder";
        placeholder.innerHTML =
          '<span class="placeholder-icon" aria-hidden="true">🖼️</span>' +
          `<span class="placeholder-label"></span>` +
          `<span class="placeholder-hint"></span>`;
        placeholder.querySelector(".placeholder-label").textContent = item.placeholder || "Фото";
        placeholder.querySelector(".placeholder-hint").textContent = item.hint || item.src;

        media.appendChild(img);
        media.appendChild(placeholder);
        card.appendChild(media);

        if (item.caption) {
          const caption = document.createElement("span");
          caption.className = "gallery-caption";
          caption.textContent = item.caption;
          card.appendChild(caption);
        }

        card.addEventListener("click", () => {
          if (!card.classList.contains("is-missing")) {
            openLightbox(item.src, item.caption || "");
          }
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
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------------------
     5. Анимация падающего снега (лёгкий Canvas)
     ------------------------------------------------------------------- */
  function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    const toggleBtn = document.getElementById("snow-toggle");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let enabled = !prefersReducedMotion;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(64, Math.max(28, Math.floor(width / 12)));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.6,
        speedY: 0.45 + Math.random() * 0.95,
        drift: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + Math.random() * 0.55,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      if (!enabled) return;

      for (const f of flakes) {
        f.y += f.speedY;
        f.phase += 0.015;
        f.x += f.drift + Math.sin(f.phase) * 0.3;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity.toFixed(2)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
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
        if (!rafId) rafId = requestAnimationFrame(draw);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
      }
    });

    window.addEventListener("resize", resize);
    resize();
    syncButton();
    if (enabled) rafId = requestAnimationFrame(draw);
  }

  /* -------------------------------------------------------------------
     6. Анимация конфетти по кнопке
     ------------------------------------------------------------------- */
  function initConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const button = document.getElementById("confetti-btn");
    const toast = document.getElementById("confetti-toast");
    if (!canvas || !canvas.getContext || !button) return;

    const ctx = canvas.getContext("2d");
    const colors = ["#f4c95d", "#f6b8c8", "#ffffff", "#8ecae6", "#ffd166"];
    let particles = [];
    let rafId = null;
    let width = 0;
    let height = 0;
    let clickCount = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
        const speed = 5 + Math.random() * 9.5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 5 + Math.random() * 6,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          gravity: 0.22 + Math.random() * 0.08,
          drag: 0.99,
          life: 1,
          decay: 0.008 + Math.random() * 0.006,
        });
      }

      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles = particles.filter((p) => p.life > 0);

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.life -= p.decay;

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
