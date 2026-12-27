/**
 * Filterable Portfolio & Visual Breakdowns Gallery + Keyboard-Accessible Lightbox.
 * Features layoutId-style sliding filter indicator, micro-depth hover cards,
 * hybrid portrait/landscape grid, and zero-crop intrinsic aspect ratios.
 */

import { createModal } from "./modal.js";
import { getGalleryPoster } from "./placeholder-art.js";
import { createSlidingIndicator } from "./sliding-indicator.js";
import { bind3DTiltCards } from "./motion-choreography.js";

function renderLightboxMedia(stageEl, item) {
  stageEl.innerHTML = "";

  if (item.video) {
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(item.video)) {
      const video = document.createElement("video");
      video.src = item.video;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (item.image) video.poster = item.image;
      stageEl.appendChild(video);
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.src = item.video;
    iframe.title = `${item.title} video breakdown`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    stageEl.appendChild(iframe);
    return;
  }

  const img = document.createElement("img");
  img.src = item.image || getGalleryPoster(item);
  img.alt = `${item.title} — ${item.category} artwork preview`;
  img.width = item.width || 1080;
  img.height = item.height || 608;
  stageEl.appendChild(img);
}

export function initGallery(items = []) {
  const filtersEl = document.getElementById("gallery-filters");
  const countEl = document.getElementById("gallery-count");
  const gridEl = document.getElementById("gallery-grid");
  const dialogEl = document.getElementById("lightbox-modal");

  if (!filtersEl || !gridEl) return;

  const titleEl = document.getElementById("lightbox-title");
  const metaEl = document.getElementById("lightbox-meta");
  const stageEl = document.getElementById("lightbox-stage");
  const summaryEl = document.getElementById("lightbox-summary");
  const notesEl = document.getElementById("lightbox-notes");
  const toolsEl = document.getElementById("lightbox-tools");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const indexEl = document.getElementById("lightbox-index");

  const categories = ["All", ...Array.from(new Set(items.map((item) => item.category)))];
  let activeCategory = "All";
  let visibleItems = [...items];
  let currentIndex = 0;

  const lightbox = dialogEl
    ? createModal(dialogEl, {
        onClose: () => {
          if (stageEl) stageEl.innerHTML = "";
        },
        onKeyDown: (event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            stepLightbox(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            stepLightbox(1);
          }
        },
      })
    : null;

  function populateLightbox(index) {
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];

    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) {
      const parts = [item.category];
      if (item.format) parts.push(item.format);
      if (item.year) parts.push(item.year);
      metaEl.textContent = parts.join(" · ");
    }
    if (stageEl) renderLightboxMedia(stageEl, item);
    if (summaryEl) summaryEl.textContent = item.summary || "";
    if (notesEl) {
      notesEl.textContent = item.notes || "";
      notesEl.hidden = !item.notes;
    }
    if (toolsEl) {
      toolsEl.innerHTML = "";
      (item.tools || []).forEach((tool) => {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = tool;
        toolsEl.appendChild(badge);
      });
    }
    if (indexEl) {
      indexEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(visibleItems.length).padStart(2, "0")}`;
    }
  }

  function stepLightbox(delta) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!stageEl || prefersReduced) {
      populateLightbox(currentIndex + delta);
      return;
    }
    stageEl.classList.add("is-swapping");
    window.setTimeout(() => {
      populateLightbox(currentIndex + delta);
      requestAnimationFrame(() => stageEl.classList.remove("is-swapping"));
    }, 110);
  }

  if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));

  function renderCards() {
    visibleItems =
      activeCategory === "All"
        ? [...items]
        : items.filter((item) => item.category === activeCategory);

    if (countEl) {
      const noun = visibleItems.length === 1 ? "study" : "studies";
      countEl.textContent = `Showing ${visibleItems.length} of ${items.length} ${noun}`;
    }

    gridEl.innerHTML = "";
    visibleItems.forEach((item, idx) => {
      const isLandscape = (item.width || 800) > (item.height || 800);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `breakdown-card ${isLandscape ? "breakdown-card--landscape" : "breakdown-card--portrait"}`;
      btn.dataset.breakdownId = item.id;
      btn.dataset.cursor = "view";
      btn.setAttribute("aria-label", `Inspect artwork: ${item.title} (${item.category})`);

      const media = document.createElement("div");
      media.className = "breakdown-card__media";

      const imgWrap = document.createElement("div");
      imgWrap.className = "breakdown-card__img-wrap";

      const img = document.createElement("img");
      img.className = "breakdown-card__img";
      img.src = item.image || getGalleryPoster(item);
      img.alt = `${item.title} — ${item.category}`;
      img.width = item.width || 1080;
      img.height = item.height || 1440;
      img.loading = "lazy";
      imgWrap.appendChild(img);

      const scrim = document.createElement("div");
      scrim.className = "breakdown-card__hover-scrim";
      scrim.setAttribute("aria-hidden", "true");
      scrim.innerHTML = `
        <span class="breakdown-card__hover-label">${item.title}</span>
        <svg class="breakdown-card__hover-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7">
          <path d="M6 14L14 6M8 6h6v6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      `;
      imgWrap.appendChild(scrim);
      media.appendChild(imgWrap);

      const body = document.createElement("div");
      body.className = "breakdown-card__body";

      const meta = document.createElement("div");
      meta.className = "breakdown-card__meta";

      const cat = document.createElement("span");
      cat.className = "breakdown-card__category";
      cat.textContent = item.category;

      const format = document.createElement("span");
      format.textContent = item.format || item.year;

      meta.append(cat, format);

      const heading = document.createElement("h3");
      heading.className = "breakdown-card__title";
      heading.textContent = item.title;

      const excerpt = document.createElement("p");
      excerpt.className = "breakdown-card__excerpt";
      excerpt.textContent = item.summary || "";

      body.append(meta, heading, excerpt);
      btn.append(media, body);

      btn.addEventListener("click", () => {
        if (!lightbox) return;
        populateLightbox(idx);
        lightbox.open(btn);
      });

      gridEl.appendChild(btn);
    });
    bind3DTiltCards(gridEl);
  }

  // Render filter chips with sliding layoutId highlight pill
  filtersEl.innerHTML = "";
  const sliding = createSlidingIndicator(filtersEl);
  let filterTimer = null;

  const chipButtons = categories.map((category, idx) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "segmented-control__btn";
    chip.setAttribute("aria-pressed", category === activeCategory ? "true" : "false");
    chip.textContent = category;

    chip.addEventListener("click", () => {
      if (category === activeCategory) return;
      const prevIdx = categories.indexOf(activeCategory);
      const dir = idx >= prevIdx ? "next" : "prev";
      activeCategory = category;

      chipButtons.forEach((b) => {
        const active = b.textContent === activeCategory;
        b.setAttribute("aria-pressed", String(active));
        if (active) sliding.moveTo(b, false);
      });

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        renderCards();
        return;
      }

      if (filterTimer) window.clearTimeout(filterTimer);
      gridEl.classList.remove("is-filtering-next", "is-filtering-prev", "is-entering-next", "is-entering-prev");
      gridEl.classList.add(dir === "next" ? "is-filtering-next" : "is-filtering-prev");
      filterTimer = window.setTimeout(() => {
        filterTimer = null;
        renderCards();
        gridEl.classList.remove("is-filtering-next", "is-filtering-prev");
        gridEl.classList.add(dir === "next" ? "is-entering-next" : "is-entering-prev");
        void gridEl.offsetWidth;
        requestAnimationFrame(() => {
          gridEl.classList.remove("is-entering-next", "is-entering-prev");
        });
      }, 170);
    });

    filtersEl.appendChild(chip);
    return chip;
  });

  renderCards();
  requestAnimationFrame(() => {
    if (chipButtons[0]) sliding.moveTo(chipButtons[0], true);
  });
}
