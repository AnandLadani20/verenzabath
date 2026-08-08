/* =========================================================
   VERENZA — main.js
   Preloader, Lenis smooth-scroll, GSAP reveals, custom cursor,
   nav overlay, counters, filters, product strip
   ========================================================= */

(function ($) {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- Preloader ---------- */
  $(window).on("load", function () {
    $("body").addClass("loaded");
  });

  /* ---------- Lenis smooth scroll ---------- */
  let lenis;
  if (window.Lenis && !reducedMotion) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- Custom cursor ---------- */
  if (!isTouch) {
    const $dot = $(".cursor-dot");
    const $ring = $(".cursor-ring");
    let mx = 0, my = 0, rx = 0, ry = 0;
    $(window).on("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      $dot.css({ transform: `translate(${mx}px, ${my}px) translate(-50%,-50%)` });
    });
    function ringLoop() {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      $ring.css({ transform: `translate(${rx}px, ${ry}px) translate(-50%,-50%)` });
      requestAnimationFrame(ringLoop);
    }
    ringLoop();
    $(document).on("mouseenter", "a, button, .cat-card, .product-card, .feat-card, .mosaic-item", function () {
      $ring.addClass("is-active");
    });
    $(document).on("mouseleave", "a, button, .cat-card, .product-card, .feat-card, .mosaic-item", function () {
      $ring.removeClass("is-active");
    });
  }

  /* ---------- Sticky header ---------- */
  const $header = $(".site-header");
  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    $header.toggleClass("scrolled", y > 40);
    $(".scroll-top").toggleClass("show", y > 500);
  }
  window.addEventListener("scroll", handleScroll);
  handleScroll();

  /* ---------- Nav overlay ---------- */
  const $body = $("body");
  $("#menuTrigger").on("click", function () {
    $body.toggleClass("nav-open");
  });
  $("#navClose").on("click", function () {
    $body.removeClass("nav-open");
  });
  $(document).on("keydown", function (e) {
    if (e.key === "Escape") $body.removeClass("nav-open");
  });
  $(".nav-links a, .nav-overlay-foot a").on("click", function () {
    $body.removeClass("nav-open");
  });
  $(".nav-links a").on("mouseenter", function () {
    const key = $(this).data("preview");
    $(".nav-preview").removeClass("is-active");
    $(`.nav-preview[data-key="${key}"]`).addClass("is-active");
  });

  /* Active nav link */
  const path = window.location.pathname.split("/").pop() || "index.html";
  $(".nav-links a").each(function () {
    if ($(this).attr("href") === path) $(this).addClass("active");
  });

  /* ---------- Scroll to top ---------- */
  $(".scroll-top").on("click", function (e) {
    e.preventDefault();
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- GSAP reveals ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray(".reveal").forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });
    gsap.utils.toArray(".reveal-fade").forEach((el) => {
      gsap.to(el, {
        opacity: 1, duration: 1.2, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%" },
      });
    });
    gsap.utils.toArray(".reveal-scale").forEach((el) => {
      gsap.to(el, {
        opacity: 1, scale: 1, duration: 1.3, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    /* Word-split headline reveal */
    document.querySelectorAll("[data-split]").forEach((el) => {
      const text = el.textContent;
      el.innerHTML = text
        .split(" ")
        .map((w) => `<span class="split-word">${w}&nbsp;</span>`)
        .join("");
      gsap.to(el.querySelectorAll(".split-word"), {
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.045,
        delay: el.hasAttribute("data-split-hero") ? 0.5 : 0,
        scrollTrigger: el.hasAttribute("data-split-hero")
          ? undefined
          : { trigger: el, start: "top 88%" },
      });
    });

    /* Stagger children (rows/cards) */
    gsap.utils.toArray("[data-stagger]").forEach((group) => {
      gsap.to(group.children, {
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: group, start: "top 85%" },
      });
      gsap.set(group.children, { opacity: 0, y: 30 });
    });
  }

  /* ---------- Counters ---------- */
  function animateCounters($scope) {
    $scope.find(".counter-item .num, .stat-ring-item .num").each(function () {
      const $el = $(this);
      if ($el.data("counted")) return;
      const target = parseInt($el.data("count"), 10);
      if (!target) return;
      const suffix = $el.data("suffix") || "";
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 2, ease: "power2.out",
        onUpdate: () => $el.text(Math.floor(obj.val) + suffix),
      });
      $el.data("counted", true);
    });
    $scope.find(".ring-fill").each(function () {
      const $ring = $(this);
      if ($ring.data("filled")) return;
      const pct = parseFloat($ring.data("pct")) || 75;
      const circumference = 326.7;
      const offset = circumference * (1 - pct / 100);
      requestAnimationFrame(() => { this.style.strokeDashoffset = offset; });
      $ring.data("filled", true);
    });
  }
  if (window.gsap && window.ScrollTrigger) {
    $(".counters-grid, .stats-row").each(function () {
      ScrollTrigger.create({
        trigger: this, start: "top 85%",
        onEnter: () => animateCounters($(this)),
      });
    });
  }

  /* ---------- Hero filmstrip slider ---------- */
  if (window.HERO_SLIDES && window.HERO_SLIDES.length && $(".hero-slider").length) {
    const slides = window.HERO_SLIDES;
    const total = slides.length;
    const interval = 6000;
    const $root = $(".hero-slider");
    const $slidesWrap = $root.find(".hero-slides");
    const $film = $root.find(".hero-filmstrip");
    const $text = $root.find(".hero-text");
    const $cur = $root.find(".hero-index .cur");
    const $bar = $root.find(".hero-index-bar i");
    let index = 0;
    let timer;

    document.documentElement.style.setProperty("--hero-interval", interval + "ms");

    slides.forEach((s, i) => {
      $slidesWrap.append(`<img src="${s.img}" alt="${s.alt}" class="hero-slide-img${i === 0 ? " is-active" : ""}" loading="${i === 0 ? "eager" : "lazy"}" />`);
      $film.append(`<button class="film-item${i === 0 ? " is-active" : ""}" data-index="${i}" style="background-image:url('${s.img}')" aria-label="Go to slide ${i + 1}"><span class="film-progress"></span></button>`);
    });

    function renderText(i) {
      const s = slides[i];
      $text.html(
        `<span class="tag">${s.tag}</span>` +
        `<h1 class="display-1">${s.title}</h1>`
      );
    }
    renderText(0);
    $root.find(".hero-index .tot").text("/ " + String(total).padStart(2, "0"));
    $cur.text("01");

    function activate(i) {
      $root.find(".hero-slide-img").removeClass("is-active");
      const img = $root.find(".hero-slide-img").get(i);
      if (img) { void img.offsetWidth; img.classList.add("is-active"); }

      $film.find(".film-item").removeClass("is-active");
      const film = $film.find(".film-item").get(i);
      if (film) { void film.offsetWidth; film.classList.add("is-active"); }
    }

    function goTo(next) {
      index = (next + total) % total;
      activate(index);
      $text.addClass("is-animating");
      setTimeout(() => {
        renderText(index);
        $text.removeClass("is-animating");
      }, 350);
      $cur.text(String(index + 1).padStart(2, "0"));
      if ($bar.length) $bar.css("width", ((index + 1) / total) * 100 + "%");
      restart();
    }

    function restart() {
      if (reducedMotion) return;
      clearInterval(timer);
      timer = setInterval(() => goTo(index + 1), interval);
    }

    $film.on("click", ".film-item", function () { goTo(parseInt($(this).data("index"), 10)); });
    $root.find(".harrow.prev").on("click", () => goTo(index - 1));
    $root.find(".harrow.next").on("click", () => goTo(index + 1));

    restart();
  }

  /* ---------- Stats band image parallax ---------- */
  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    $(".stats-band .bg-img img").each(function () {
      gsap.fromTo(
        this,
        { yPercent: -12 },
        {
          yPercent: 12, ease: "none",
          scrollTrigger: {
            trigger: this.closest(".stats-band"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
  }

  /* ---------- Swiper: Featured product strip ---------- */
  /* Slides are populated async from products.json, so init after products:ready */
  $(document).on("products:ready", function () {
    if (window.Swiper && $(".strip-swiper").length && !$(".strip-swiper")[0].swiper) {
      new Swiper(".strip-swiper", {
        slidesPerView: 1.15,
        spaceBetween: 24,
        navigation: { nextEl: ".strip-next", prevEl: ".strip-prev" },
        breakpoints: {
          576: { slidesPerView: 2, spaceBetween: 24 },
          992: { slidesPerView: 3, spaceBetween: 30 },
          1300: { slidesPerView: 4, spaceBetween: 32 },
        },
      });
    }
  });

  /* ---------- Product / Gallery filter ---------- */
  $(".filter-tabs button").on("click", function () {
    const filter = $(this).data("filter");
    $(".filter-tabs button").removeClass("active");
    $(this).addClass("active");
    $(".filterable-item").each(function () {
      const cat = $(this).data("category");
      if (filter === "all" || cat === filter) $(this).fadeIn(350);
      else $(this).fadeOut(250);
    });
  });

  /* ---------- Magnetic buttons ---------- */
  if (window.gsap && !isTouch) {
    $(".btn-fill, .btn-outline-editorial").each(function () {
      const el = this;
      $(el).on("mousemove", function (e) {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power2.out" });
      });
      $(el).on("mouseleave", function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
      });
    });
  }

})(jQuery);
