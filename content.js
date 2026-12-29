/* =====================================================================
   ВСЕ ТЕКСТЫ И ФОТОГРАФИИ САЙТА МЕНЯЮТСЯ ЗДЕСЬ
   ===================================================================== */

const SITE_CONTENT = {
  pageTitle: "С Новым годом, Лера! 🎀",

  // 1. Главный экран
  hero: {
    badge: "с новым 2027 годом 🎀",
    title: "С Новым годом, Лера!",
    subtitle: "",
    photo: "images/hero.jpg",
    photoAlt: "Мы вместе у ёлки",
  },

  // 2. Поздравление от Артёма
  letter: {
    title: "С Новым годом, Лера! 🎄💗",
    paragraphs: [
      "Словами не передать, как сильно я тебя люблю. Мне нравится в тебе всё, и я не знаю, кто бы мог быть мне так дорог, как ты. С тобой время пролетает незаметно, часы вместе проходят за минуты.",
      "В новом 2027 году желаю тебе поменьше нервничать и переживать, побольше сна и приятных моментов. Я сделаю всё, чтобы ты чувствовала себя счастливой, всегда буду рядом и что бы ни случилось всегда помогу тебе.",
    ],
    signature: "Твой Артём 💗",
  },

  // 3. Галерея фотографий (11 фото + 1 на главном экране = все 12 уникальных)
  gallery: {
    title: "наши фотки",
    subtitle: "жми на любую, чтобы открыть поближе",
    photos: [
      {
        src: "images/p1.jpg",
        caption: "обнимашки 💗",
        position: "center 30%",
        featured: false,
      },
      {
        src: "images/p2.jpg",
        caption: "мы ✨",
        position: "center 25%",
        featured: false,
      },
      {
        src: "images/p3.jpg",
        caption: "милая шапка 🐰",
        position: "center 22%",
        featured: false,
      },
      {
        src: "images/p4.jpg",
        caption: "розовая чёлка топ 💖",
        position: "center 22%",
        featured: false,
      },
      {
        src: "images/p5.jpg",
        caption: "капитан Лера ⚓",
        position: "center 22%",
        featured: false,
      },
      {
        src: "images/p6.jpg",
        caption: "самая красивая 🥺",
        position: "center 25%",
        featured: false,
      },
      {
        src: "images/p7.jpg",
        caption: "киберспортсменка 🎮",
        position: "center 40%",
        featured: false,
      },
      {
        src: "images/p8.jpg",
        caption: "клубочек в кресле 🐱",
        position: "center 35%",
        featured: false,
      },
      {
        src: "images/p9.jpg",
        caption: "режим улитки 🐌",
        position: "center 35%",
        featured: false,
      },
      {
        src: "images/p10.jpg",
        caption: "на прогулке 🌿",
        position: "center 50%",
        featured: false,
      },
      {
        src: "images/p11.jpg",
        caption: "на счастье ведь 😅✨",
        position: "center 18%",
        featured: true,
      },
    ],
  },

  // 4. Интерактивные карточки-пожелания
  wishes: {
    title: "чего тебе желаю",
    items: [
      {
        icon: "😴",
        title: "Нормально высыпаться",
        text: "Чтобы будильник не бесил, а сил хватало на всё, что захочешь.",
      },
      {
        icon: "🐱",
        title: "Побольше котиков",
        text: "Пушистых, толстых, смешных — каких угодно, лишь бы ты улыбалась.",
      },
      {
        icon: "✨",
        title: "Без лишней фигни",
        text: "Поменьше загонов, нервов и дурацких ситуаций в 2027.",
      },
      {
        icon: "💗",
        title: "Классного года нам",
        text: "Побольше прогулок, смешных фоток и обнимашек вместе.",
      },
    ],
  },

  // 5. Финальный блок
  finale: {
    title: "жми кнопку",
    text: "там конфетти",
    buttonText: "бабах 🎉",
    toastMessages: [
      "с новым годом, Лер 💗",
      "обнимаю крепко — Артём",
      "если что, ты у меня самая лучшая",
    ],
  },

  footer: "сделал Артём для Леры • 2027",
};
