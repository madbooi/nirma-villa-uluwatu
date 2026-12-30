(() => {
  const WA_NUMBER = "6287860774492";
  const DIRECT_RATE = 650000;
  const OTA_RATE = 780000;

  // Scroll progress fallback for browsers without native animation-timeline
  const progressBar = document.getElementById("scrollProgress");
  if (progressBar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke limestone editorial GSAP motion (fail-open headings + scrubbed parallax)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.CustomEase) plugins.push(window.CustomEase);
    window.gsap.registerPlugin(...plugins);
    const coastalEase = window.CustomEase ? window.CustomEase.create("nvCoastal", "0.22, 1, 0.36, 1") : "power3.out";
    masks.forEach((m) => m.classList.add("is-visible"));

    const heroH1 = document.querySelector(".hero h1 > span");
    const heroTl = window.gsap.timeline({ defaults: { ease: coastalEase } });
    heroTl.from(".hero .eyebrow", { y: 14, opacity: 0, duration: 0.55, clearProps: "transform,opacity" });
    if (heroH1 && window.SplitText) {
      const sp = window.SplitText.create(heroH1, { type: "words", mask: "words" });
      splits.push(sp);
      heroTl.from(sp.words, { yPercent: 108, duration: 0.85, stagger: 0.05, clearProps: "transform" }, "-=0.3");
    } else if (heroH1) {
      heroTl.from(heroH1, { yPercent: 105, duration: 0.85, clearProps: "transform" }, "-=0.3");
    }
    heroTl
      .from(".hero-lead", { y: 16, opacity: 0, duration: 0.55, clearProps: "transform,opacity" }, "-=0.45")
      .from(".hero-actions > *", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, "-=0.35")
      .from(".hero-frame img", { scale: 1.07, opacity: 0, duration: 1.05, clearProps: "transform,opacity" }, 0.15)
      .from(".stat-cell", { y: 14, opacity: 0, duration: 0.45, stagger: 0.06, clearProps: "transform,opacity" }, "-=0.45");

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105,
        duration: 0.8,
        ease: coastalEase,
        clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".pillar-item", {
      y: 22, opacity: 0, duration: 0.6, stagger: 0.08, ease: coastalEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".pillars-grid", start: "top 86%", once: true }
    });

    window.gsap.from(".gal-card", {
      y: 24, opacity: 0, duration: 0.65, stagger: 0.08, ease: coastalEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".gallery-grid", start: "top 85%", once: true }
    });

    document.querySelectorAll(".gal-card img, .stay-media img").forEach((img) => {
      window.gsap.fromTo(img, { scale: 1.07, yPercent: -3 }, {
        scale: 1.07, yPercent: 3, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });

    window.gsap.from(".review-card", {
      y: 22, opacity: 0, duration: 0.6, stagger: 0.1, ease: coastalEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".reviews-grid", start: "top 86%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.05 });
    masks.forEach((el) => io.observe(el));
    setTimeout(() => masks.forEach((el) => el.classList.add("is-visible")), 1400);
  } else {
    masks.forEach((el) => el.classList.add("is-visible"));
  }

  // Mobile nav drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileNav.setAttribute("aria-hidden", String(!open));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.setAttribute("aria-hidden", "true");
      });
    });
  }

  // Direct Rate Estimator + WhatsApp Booking
  const checkIn = document.getElementById("checkIn");
  const checkOut = document.getElementById("checkOut");
  const guests = document.getElementById("guests");
  const guestName = document.getElementById("guestName");
  const guestNote = document.getElementById("guestNote");
  const estNightsLabel = document.getElementById("estNightsLabel");
  const estTotal = document.getElementById("estTotal");
  const estSavings = document.getElementById("estSavings");
  const bookingForm = document.getElementById("bookingForm");

  let currentLang = "en";
  const formatIDR = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
  const toISO = (d) => d.toISOString().split("T")[0];

  const today = new Date();
  const dIn = new Date(today);
  dIn.setDate(today.getDate() + 5);
  const dOut = new Date(dIn);
  dOut.setDate(dIn.getDate() + 3);

  if (checkIn && checkOut) {
    checkIn.min = toISO(today);
    checkIn.value = toISO(dIn);
    checkOut.min = toISO(dIn);
    checkOut.value = toISO(dOut);
  }

  const getNights = () => {
    if (!checkIn?.value || !checkOut?.value) return 3;
    const diff = Math.round((new Date(checkOut.value) - new Date(checkIn.value)) / 86400000);
    return diff > 0 ? diff : 1;
  };

  const i18n = window.SITE_I18N || {};
  const updateEstimate = () => {
    const nights = getNights();
    const rooms = Number(guests?.value || 2) > 2 ? 2 : 1;
    const total = nights * DIRECT_RATE * rooms;
    const save = nights * (OTA_RATE - DIRECT_RATE) * rooms;
    const t = i18n[currentLang] || i18n.en || {};
    if (estNightsLabel) {
      estNightsLabel.textContent = t._estNights ? t._estNights(nights) : `${nights} night${nights > 1 ? "s" : ""} direct estimate`;
    }
    if (estTotal) estTotal.textContent = formatIDR(total);
    if (estSavings) {
      estSavings.textContent = t._estSave ? t._estSave(formatIDR(save)) : `Save ~${formatIDR(save)} vs OTA`;
    }
  };

  checkIn?.addEventListener("change", () => {
    if (checkOut && checkOut.value <= checkIn.value) {
      const next = new Date(checkIn.value);
      next.setDate(next.getDate() + 1);
      checkOut.value = toISO(next);
    }
    if (checkOut) checkOut.min = checkIn.value;
    updateEstimate();
  });
  checkOut?.addEventListener("change", updateEstimate);
  guests?.addEventListener("change", updateEstimate);

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nights = getNights();
    const name = guestName?.value.trim();
    const note = guestNote?.value.trim();
    const g = guests?.value || "2";
    const t = i18n[currentLang] || i18n.en || {};
    const lines = t._wa ? t._wa(name, checkIn?.value, checkOut?.value, nights, g, note) : [
      "Hi Nirma Villa & Guest House Uluwatu,",
      name ? `My name is ${name}. I'd like to check direct room availability:` : "I'd like to check direct room availability:",
      `Check-in: ${checkIn?.value}`, `Check-out: ${checkOut?.value} (${nights} nights)`, `Guests: ${g}`,
      note ? `Note: ${note}` : null,
      "Could you share your best direct WhatsApp rate? Thank you!"
    ];
    const msg = encodeURIComponent(lines.filter(Boolean).join("\n"));
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, "_blank", "noopener");
  });

  // 10-Language Switcher with SplitText revert + RTL + localStorage
  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (lang, persist = true) => {
    if (!lang || !i18n[lang]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (typeof i18n[lang][key] === "string") el.textContent = i18n[lang][key];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
    updateEstimate();
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && i18n[saved] && saved !== "en") applyLang(saved, false);
  } catch {}

  updateEstimate();
})();
