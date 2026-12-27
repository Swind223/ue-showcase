(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Current year ---------- */

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Header + reading progress ---------- */

  const header = document.querySelector("[data-header]");
  const progress = document.querySelector(".scroll-progress");
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || window.pageYOffset;
    const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 24);
    }

    if (progress) {
      const ratio = Math.min(1, Math.max(0, scrollTop / scrollRange));
      progress.style.transform = `scaleX(${ratio})`;
    }

    scrollTicking = false;
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  updateScrollUI();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- Reveal on scroll ---------- */

  const revealNodes = Array.from(document.querySelectorAll(".reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ---------- Active project navigation ---------- */

  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (navSections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("is-active", isActive);

            if (isActive) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-28% 0px -62% 0px", threshold: 0 }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Video players ---------- */

  const videoFrames = Array.from(document.querySelectorAll("[data-video-frame]"));
  const videoStates = new WeakMap();

  videoFrames.forEach((frame) => {
    const video = frame.querySelector("video");
    const cover = frame.querySelector("[data-video-cover]");
    const coverLabel = frame.querySelector("[data-cover-label]");

    if (!video || !cover) {
      return;
    }

    const defaultLabel = coverLabel ? coverLabel.textContent : "播放演示";
    const defaultAria = cover.getAttribute("aria-label") || "播放演示视频";
    const sources = Array.from(video.querySelectorAll("source"));
    let loadTimer = 0;
    let failed = false;

    videoStates.set(frame, { video, cover, coverLabel, defaultLabel, defaultAria });

    function clearLoadTimer() {
      window.clearTimeout(loadTimer);
      loadTimer = 0;
    }

    function failPlayback() {
      clearLoadTimer();
      failed = true;
      frame.classList.remove("is-loading");
      frame.classList.remove("is-playing");

      if (coverLabel) {
        coverLabel.textContent = "加载失败，请重试";
      }
      cover.setAttribute("aria-label", "视频加载失败，点击重试");
    }

    cover.addEventListener("click", () => {
      if (failed) {
        failed = false;
        video.load();
      }

      if (video.ended) {
        video.currentTime = 0;
      }

      clearLoadTimer();
      loadTimer = window.setTimeout(() => {
        if (frame.classList.contains("is-loading")) {
          failPlayback();
        }
      }, 15000);

      frame.classList.add("is-loading");
      frame.classList.add("is-playing");

      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt
          .then(() => {
            clearLoadTimer();
            frame.classList.remove("is-loading");
          })
          .catch((error) => {
            if (error && error.name === "AbortError") {
              clearLoadTimer();
              frame.classList.remove("is-loading");
              return;
            }
            failPlayback();
          });
      }
    });

    video.addEventListener("playing", () => {
      failed = false;
      clearLoadTimer();
      frame.classList.remove("is-loading");
    });

    video.addEventListener("pause", () => {
      clearLoadTimer();
      frame.classList.remove("is-loading");
    });

    video.addEventListener("play", () => {
      frame.classList.add("is-playing");

      videoFrames.forEach((otherFrame) => {
        if (otherFrame === frame) {
          return;
        }

        const other = videoStates.get(otherFrame);
        if (!other) {
          return;
        }

        if (!other.video.paused && !other.video.ended) {
          other.video.pause();
        }

        // Only one demo stays active at a time. Releasing the previous clip
        // stops background buffering from competing with the new video.
        if (
          otherFrame.classList.contains("is-playing") ||
          otherFrame.classList.contains("is-loading") ||
          other.video.currentTime > 0
        ) {
          otherFrame.classList.remove("is-loading");
          otherFrame.classList.remove("is-playing");
          other.video.load();

          if (other.coverLabel) {
            other.coverLabel.textContent = other.defaultLabel;
          }
          other.cover.setAttribute("aria-label", other.defaultAria);
        }
      });
    });

    video.addEventListener("ended", () => {
      failed = false;
      clearLoadTimer();
      frame.classList.remove("is-loading");
      frame.classList.remove("is-playing");
      if (coverLabel) {
        coverLabel.textContent = "重播演示";
      }
      cover.setAttribute("aria-label", defaultAria.replace("播放", "重播"));
    });

    video.addEventListener("error", () => {
      failPlayback();
    });

    sources.forEach((source) => {
      source.addEventListener("error", () => {
        window.setTimeout(() => {
          if (video.readyState === 0 && video.networkState === 3) {
            failPlayback();
          }
        }, 80);
      });
    });

    video.addEventListener("emptied", () => {
      if (!frame.classList.contains("is-playing")) {
        if (coverLabel) {
          coverLabel.textContent = defaultLabel;
        }
        cover.setAttribute("aria-label", defaultAria);
      }
    });
  });

  /* ---------- Screenshot lightbox ---------- */

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = lightbox ? lightbox.querySelector("[data-lightbox-close]") : null;
  const lightboxPrev = lightbox ? lightbox.querySelector("[data-lightbox-prev]") : null;
  const lightboxNext = lightbox ? lightbox.querySelector("[data-lightbox-next]") : null;

  if (
    lightbox &&
    lightboxImage &&
    lightboxCaption &&
    lightboxCounter &&
    lightboxClose &&
    lightboxPrev &&
    lightboxNext &&
    typeof lightbox.showModal === "function"
  ) {
    let galleryButtons = [];
    let currentIndex = 0;
    let previousTrigger = null;

    function preloadNeighbors() {
      if (galleryButtons.length < 2) {
        return;
      }

      [currentIndex - 1, currentIndex + 1].forEach((index) => {
        const wrappedIndex = (index + galleryButtons.length) % galleryButtons.length;
        const image = galleryButtons[wrappedIndex].querySelector("img");

        if (image) {
          const preloader = new Image();
          preloader.src = image.currentSrc || image.src;
        }
      });
    }

    function renderLightbox() {
      const trigger = galleryButtons[currentIndex];
      if (!trigger) {
        return;
      }

      const image = trigger.querySelector("img");
      if (!image) {
        return;
      }

      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = trigger.dataset.caption || image.alt;
      lightboxCounter.textContent = `${currentIndex + 1} / ${galleryButtons.length}`;

      const hasMultiple = galleryButtons.length > 1;
      lightboxPrev.hidden = !hasMultiple;
      lightboxNext.hidden = !hasMultiple;

      preloadNeighbors();
    }

    function moveLightbox(step) {
      if (galleryButtons.length < 2) {
        return;
      }

      currentIndex = (currentIndex + step + galleryButtons.length) % galleryButtons.length;
      renderLightbox();
    }

    function openLightbox(trigger) {
      const gallery = trigger.closest(".gallery");
      if (!gallery) {
        return;
      }

      galleryButtons = Array.from(gallery.querySelectorAll(".shot__open"));
      currentIndex = galleryButtons.indexOf(trigger);

      if (currentIndex < 0) {
        galleryButtons = [];
        return;
      }

      previousTrigger = trigger;
      renderLightbox();

      if (!lightbox.open) {
        lightbox.showModal();
      }
      root.classList.add("is-locked");
    }

    function closeLightbox() {
      if (lightbox.open) {
        lightbox.close();
      }
    }

    document.querySelectorAll(".shot__open").forEach((trigger) => {
      trigger.addEventListener("click", () => openLightbox(trigger));
    });

    lightboxClose.addEventListener("click", closeLightbox);
    lightboxPrev.addEventListener("click", () => moveLightbox(-1));
    lightboxNext.addEventListener("click", () => moveLightbox(1));

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveLightbox(1);
      }
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("close", () => {
      root.classList.remove("is-locked");
      lightboxImage.removeAttribute("src");

      if (previousTrigger && typeof previousTrigger.focus === "function") {
        previousTrigger.focus({ preventScroll: true });
      }
    });
  }
})();
