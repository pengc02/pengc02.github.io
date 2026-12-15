(function () {
  // 1. Carousel navigation + pagination dots
  function setupCarousel(trackId, dotsId) {
    const track = document.getElementById(trackId);
    const dotsWrap = document.getElementById(dotsId);
    if (!track) return;

    const slides = Array.from(track.children);
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
        dot.addEventListener("click", () => {
          const step = track.clientWidth + 16;
          track.scrollTo({ left: idx * step, behavior: "smooth" });
        });
        dotsWrap.appendChild(dot);
      });
    }

    function updateActiveDot() {
      if (!dotsWrap) return;
      const step = track.clientWidth + 16;
      const idx = Math.round(track.scrollLeft / step);
      const dots = dotsWrap.querySelectorAll(".carousel-dot");
      dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    }

    track.addEventListener("scroll", () => {
      window.requestAnimationFrame(updateActiveDot);
    });
  }

  setupCarousel("self-reenactment-track", "self-dots");
  setupCarousel("cross-reenactment-track", "cross-dots");

  document.querySelectorAll(".carousel-arrow[data-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const track = document.getElementById(btn.dataset.target);
      if (!track) return;
      const dir = Number(btn.dataset.dir) || 1;
      const first = track.firstElementChild;
      if (!first) return;
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap || "16") || 16;
      const step = first.getBoundingClientRect().width + gap;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (dir > 0 && track.scrollLeft >= maxScroll - 8) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else if (dir < 0 && track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        track.scrollBy({ left: dir * step, behavior: "smooth" });
      }
    });
  });

  // 2. RMS 4-way synced video comparison
  const rmsSubjects = {
    "1513": {
      woDepth: "assets/videos/rms/1513/1_wo_depthctrl.mp4",
      woTraj: "assets/videos/rms/1513/2_wo_traj.mp4",
      ours: "assets/videos/rms/1513/3_ours.mp4",
      gt: "assets/videos/rms/1513/4_gt.mp4",
    },
    "1511": {
      woDepth: "assets/videos/rms/1511/1_wo_depthctrl.mp4",
      woTraj: "assets/videos/rms/1511/2_wo_traj.mp4",
      ours: "assets/videos/rms/1511/3_ours.mp4",
      gt: "assets/videos/rms/1511/4_gt.mp4",
    },
  };

  const rmsVideos = Array.from(document.querySelectorAll(".rms-sync-video"));
  const rmsToggleBtn = document.getElementById("rms-play-toggle");
  const rmsRestartBtn = document.getElementById("rms-restart");
  let rmsPaused = false;

  function syncPlayRms(resetTime) {
    rmsVideos.forEach((v) => {
      if (resetTime) v.currentTime = 0;
      if (!rmsPaused) {
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    });
  }

  document.querySelectorAll(".rms-subject-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.subject;
      const cfg = rmsSubjects[id];
      if (!cfg) return;
      document.querySelectorAll(".rms-subject-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      rmsVideos.forEach((v) => {
        const key = v.dataset.rmsKey;
        if (cfg[key]) {
          v.src = cfg[key];
          v.load();
        }
      });
      rmsPaused = false;
      if (rmsToggleBtn) {
        rmsToggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause All';
      }
      syncPlayRms(true);
    });
  });

  if (rmsToggleBtn) {
    rmsToggleBtn.addEventListener("click", () => {
      rmsPaused = !rmsPaused;
      rmsVideos.forEach((v) => {
        if (rmsPaused) {
          v.pause();
        } else {
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      });
      rmsToggleBtn.innerHTML = rmsPaused
        ? '<i class="fa-solid fa-play"></i> Play All'
        : '<i class="fa-solid fa-pause"></i> Pause All';
    });
  }

  if (rmsRestartBtn) {
    rmsRestartBtn.addEventListener("click", () => {
      rmsPaused = false;
      if (rmsToggleBtn) {
        rmsToggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause All';
      }
      syncPlayRms(true);
    });
  }

  // 3. Smooth Multi-Page Horizontal Sliders (Static Reconstruction & Dynamic Animation)
  function setupSmoothSlider({ trackId, indicatorId, prevId, nextId, dotsId, prefixHtml, pageLabels }) {
    const track = document.getElementById(trackId);
    const indicator = document.getElementById(indicatorId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const dots = Array.from(document.querySelectorAll(`#${dotsId} .carousel-dot`));
    const videos = track ? Array.from(track.querySelectorAll("video")) : [];
    if (!track || !videos.length) return;

    let currentIdx = 0;

    function goToPage(nextIdx) {
      currentIdx = (nextIdx + videos.length) % videos.length;
      track.style.transform = `translate3d(-${currentIdx * 100}%, 0, 0)`;

      videos.forEach((v, i) => {
        if (i === currentIdx) {
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } else {
          setTimeout(() => {
            if (currentIdx !== i) v.pause();
          }, 600);
        }
      });

      if (indicator) {
        if (pageLabels && pageLabels[currentIdx]) {
          indicator.innerHTML = `${pageLabels[currentIdx]} &middot; ${currentIdx + 1} / ${videos.length}`;
        } else {
          indicator.textContent = `Page ${currentIdx + 1} / ${videos.length}`;
        }
      }
      dots.forEach((d, i) => d.classList.toggle("active", i === currentIdx));
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToPage(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToPage(currentIdx + 1));
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.dataset.slideIdx);
        if (!Number.isNaN(idx)) goToPage(idx);
      });
    });
  }

  setupSmoothSlider({
    trackId: "static-slider-track",
    indicatorId: "static-page-indicator",
    prevId: "static-prev-btn",
    nextId: "static-next-btn",
    dotsId: "static-dots",
  });

  setupSmoothSlider({
    trackId: "driving-slider-track",
    indicatorId: "driving-page-indicator",
    prevId: "driving-prev-btn",
    nextId: "driving-next-btn",
    dotsId: "driving-dots",
  });

  setupSmoothSlider({
    trackId: "cmp-slider-track",
    indicatorId: "cmp-page-indicator",
    prevId: "cmp-prev-btn",
    nextId: "cmp-next-btn",
    dotsId: "cmp-dots",
    pageLabels: [
      "NeRSemble &middot; Self-reenactment",
      "NeRSemble &middot; Cross-reenactment",
      "FaceCap &middot; Self-reenactment",
      "FaceCap &middot; Cross-reenactment",
      "In-the-Wild &middot; Cross-reenactment",
    ],
  });

  setupSmoothSlider({
    trackId: "ab-slider-track",
    indicatorId: "ab-page-indicator",
    prevId: "ab-prev-btn",
    nextId: "ab-next-btn",
    dotsId: "ab-dots",
    pageLabels: [
      "Effect of RMS Multi-View Input",
      "Camera Interpolation &amp; Depth Control",
      "Effect of FaceGen Hybrid Data Engine",
      "Position Map &amp; Mouth Loss",
    ],
  });

  // 4. Qualitative Results Tab Video Switchers (Comparisons & Ablations)
  function setupVideoTabSwitcher(btnSelector, videoId, captionId) {
    const buttons = document.querySelectorAll(btnSelector);
    const video = document.getElementById(videoId);
    const caption = document.getElementById(captionId);
    if (!buttons.length || !video) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.dataset.src;
        if (!src) return;
        buttons.forEach((b) => b.classList.toggle("active", b === btn));
        if (caption && btn.dataset.caption) {
          caption.innerHTML = btn.dataset.caption;
        }
        const sourceEl = video.querySelector("source");
        if (sourceEl) {
          sourceEl.src = src;
        } else {
          video.src = src;
        }
        video.load();
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      });
    });
  }

  setupVideoTabSwitcher(".cmp-tab-btn", "cmp-video-player", "cmp-caption");
  setupVideoTabSwitcher(".ab-tab-btn", "ab-video-player", "ab-caption");

  // 4. Live Demo Tabs
  document.querySelectorAll(".demo-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.demoTab;
      document.querySelectorAll(".demo-tab-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      document.querySelectorAll(".demo-panel-pane").forEach((pane) =>
        pane.classList.toggle("active", pane.id === target)
      );
    });
  });

  // 4. BibTeX Tabs & Copy
  document.querySelectorAll(".bib-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.bibTab;
      document.querySelectorAll(".bib-tab-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      document.querySelectorAll(".bibtex-pane").forEach((pane) =>
        pane.classList.toggle("active", pane.id === target)
      );
    });
  });

  const copyBibBtn = document.getElementById("copy-bib-btn");
  if (copyBibBtn) {
    copyBibBtn.addEventListener("click", async () => {
      const activePane = document.querySelector(".bibtex-pane.active code");
      if (!activePane) return;
      try {
        await navigator.clipboard.writeText(activePane.innerText.trim());
        const orig = copyBibBtn.innerHTML;
        copyBibBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
        setTimeout(() => {
          copyBibBtn.innerHTML = orig;
        }, 1800);
      } catch (e) {
        console.error(e);
      }
    });
  }

  // 5. Image Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll("img.seamless-img").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add("open");
    });
  });

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("open");
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lightboxClose) closeLightbox();
    });
  }
  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // Custom playback rate for designated showcase videos
  document.querySelectorAll("video[data-playback-rate]").forEach((v) => {
    const rate = parseFloat(v.dataset.playbackRate);
    if (!Number.isFinite(rate) || rate <= 0) return;
    const applyRate = () => {
      v.defaultPlaybackRate = rate;
      v.playbackRate = rate;
    };
    applyRate();
    v.addEventListener("loadedmetadata", applyRate);
    v.addEventListener("play", applyRate);
  });

  // 6. Pause off-screen videos for smooth performance
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (video.classList.contains("rms-sync-video") && rmsPaused) return;
          if (entry.isIntersecting) {
            const p = video.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll("video[autoplay]").forEach((v) => observer.observe(v));
  }
})();
