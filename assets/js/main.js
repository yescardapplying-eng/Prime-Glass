/* ==========================================================================
   Prime Glass Partition — Interactive Behaviour & Animations
   ========================================================================== */

(function () {
  "use strict";

  // 1. Sticky Header Scroll State & Mobile Drawer
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const mobileDrawer = document.querySelector(".mobile-drawer");
  const mobileSubToggle = document.querySelector(".mobile-sub-toggle");
  const mobileSub = document.querySelector(".mobile-sub");

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (
        mobileDrawer.classList.contains("is-open") &&
        !mobileDrawer.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (mobileSubToggle && mobileSub) {
    mobileSubToggle.addEventListener("click", () => {
      const open = mobileSub.classList.toggle("is-open");
      mobileSubToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // 2. Hero Slideshow
  const heroSlides = document.querySelectorAll(".hero-slide");
  if (heroSlides.length > 1) {
    let heroIdx = 0;
    setInterval(() => {
      heroSlides[heroIdx].classList.remove("is-active");
      heroIdx = (heroIdx + 1) % heroSlides.length;
      heroSlides[heroIdx].classList.add("is-active");
    }, 3500);
  }

  // 3. Scroll-Reveal Animations (Deliberate Scroll-Triggered Reveal)
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0) {
    const revealVisible = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      reveals.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.88 && rect.bottom >= 0) {
          el.classList.add("is-visible");
        }
      });
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: "0px 0px -10% 0px" }
      );
      reveals.forEach((el) => observer.observe(el));
      window.addEventListener("scroll", revealVisible, { passive: true });
      window.addEventListener("hashchange", revealVisible);
      setTimeout(revealVisible, 120);
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // 4. Animated Stat Counters
  const counters = document.querySelectorAll("[data-counter]");
  if (counters.length > 0 && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-counter"), 10) || 0;
          const suffix = el.getAttribute("data-suffix") || "";
          const duration = 1100;
          const start = performance.now();

          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = Math.round(eased * target);
            el.textContent = `${val}${suffix}`;
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          counterObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  // 5. Product & Door System Tabs + Mini Gallery Switchers
  document.querySelectorAll("[data-tabs]").forEach((tabGroup) => {
    const buttons = tabGroup.querySelectorAll("[data-tab-target]");
    const panels = tabGroup.querySelectorAll("[data-tab-panel]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        panels.forEach((p) => {
          p.classList.toggle("is-active", p.getAttribute("data-tab-panel") === target);
        });
      });
    });
  });

  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const mainImg = gallery.querySelector(".mini-gallery-main img");
    const thumbs = Array.from(gallery.querySelectorAll(".mini-thumb"));
    if (!mainImg || thumbs.length === 0) return;

    let current = 0;
    const setSlide = (idx) => {
      current = idx;
      const src = thumbs[idx].getAttribute("data-src");
      const alt = thumbs[idx].getAttribute("data-alt") || mainImg.alt;
      if (src) mainImg.src = src;
      mainImg.alt = alt;
      thumbs.forEach((t, i) => t.classList.toggle("is-active", i === idx));
    };

    thumbs.forEach((thumb, idx) => {
      thumb.addEventListener("click", () => setSlide(idx));
    });

    setInterval(() => {
      const panel = gallery.closest(".tab-panel");
      if (panel && !panel.classList.contains("is-active")) return;
      setSlide((current + 1) % thumbs.length);
    }, 3000);
  });

  // 6. Google My Business (GMB) Review Carousel — 8 Testimonials, Auto 2 Seconds
  document.querySelectorAll("[data-gmb-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".gmb-track");
    const cards = Array.from(carousel.querySelectorAll(".gmb-card"));
    const prevBtn = carousel.parentElement.querySelector("[data-gmb-prev]");
    const nextBtn = carousel.parentElement.querySelector("[data-gmb-next]");
    const dotsWrap = carousel.parentElement.querySelector("[data-gmb-dots]");
    if (!track || cards.length === 0) return;

    let index = 0;
    let paused = false;
    let timer = null;

    const getVisibleCount = () => {
      if (window.innerWidth <= 767) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    };

    const getMaxIndex = () => Math.max(0, cards.length - getVisibleCount());

    const buildDots = () => {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      const maxIdx = getMaxIndex();
      for (let i = 0; i <= maxIdx; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "gmb-dot" + (i === index ? " is-active" : "");
        dot.setAttribute("aria-label", `Review slide ${i + 1}`);
        dot.addEventListener("click", () => {
          index = i;
          update();
          restart();
        });
        dotsWrap.appendChild(dot);
      }
    };

    const update = () => {
      const maxIdx = getMaxIndex();
      if (index > maxIdx) index = 0;
      if (index < 0) index = maxIdx;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = 20;
      const offset = index * (cardWidth + gap);
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;

      if (dotsWrap) {
        dotsWrap.querySelectorAll(".gmb-dot").forEach((d, i) => {
          d.classList.toggle("is-active", i === index);
        });
      }
    };

    const next = () => {
      const maxIdx = getMaxIndex();
      index = index >= maxIdx ? 0 : index + 1;
      update();
    };

    const prev = () => {
      const maxIdx = getMaxIndex();
      index = index <= 0 ? maxIdx : index - 1;
      update();
    };

    const start = () => {
      stop();
      timer = setInterval(() => {
        if (!paused) next();
      }, 2000);
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const restart = () => {
      start();
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        prev();
        restart();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        next();
        restart();
      });
    }

    carousel.addEventListener("mouseenter", () => {
      paused = true;
    });
    carousel.addEventListener("mouseleave", () => {
      paused = false;
    });

    window.addEventListener("resize", () => {
      buildDots();
      update();
    });

    buildDots();
    update();
    start();
  });

  // 7. Sequential Exclusive Animated FAQ Accordion
  // Clicking Question 2 while Question 1 is open:
  // Step A: Smoothly animate closing Question 1
  // Step B: Once closed (~320ms), smoothly animate opening Question 2
  document.querySelectorAll("[data-faq-list]").forEach((list) => {
    const items = Array.from(list.querySelectorAll(".faq-item"));
    let transitionTimer = null;

    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;

      trigger.addEventListener("click", () => {
        if (transitionTimer) {
          clearTimeout(transitionTimer);
          transitionTimer = null;
        }

        const isAlreadyOpen = item.classList.contains("is-open");
        const currentlyOpen = items.find((other) => other !== item && other.classList.contains("is-open"));

        if (isAlreadyOpen) {
          item.classList.remove("is-open");
          trigger.setAttribute("aria-expanded", "false");
          return;
        }

        if (currentlyOpen) {
          currentlyOpen.classList.remove("is-open");
          const openBtn = currentlyOpen.querySelector(".faq-trigger");
          if (openBtn) openBtn.setAttribute("aria-expanded", "false");

          transitionTimer = setTimeout(() => {
            item.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
            transitionTimer = null;
          }, 300);
        } else {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  });
})();
