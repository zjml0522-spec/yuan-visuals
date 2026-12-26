/**
 * Framer-style layoutId sliding highlight indicator for segmented tabs & filter chips.
 * Tracks both X and Y coordinates so wrapped multi-line controls glide seamlessly on mobile.
 */

export function createSlidingIndicator(containerEl) {
  if (!containerEl) {
    return { moveTo: () => {}, refresh: () => {} };
  }

  let indicatorEl = containerEl.querySelector(".segmented-control__indicator");
  if (!indicatorEl) {
    indicatorEl = document.createElement("span");
    indicatorEl.className = "segmented-control__indicator";
    indicatorEl.setAttribute("aria-hidden", "true");
    containerEl.prepend(indicatorEl);
  }

  let currentTarget = null;

  function moveTo(targetEl, instant = false) {
    if (!targetEl) return;
    currentTarget = targetEl;

    const left = targetEl.offsetLeft;
    const top = targetEl.offsetTop;
    const width = targetEl.offsetWidth;
    const height = targetEl.offsetHeight;

    if (width <= 0 || height <= 0) return;

    if (instant) {
      indicatorEl.style.transition = "none";
    }

    indicatorEl.style.width = `${width}px`;
    indicatorEl.style.height = `${height}px`;
    indicatorEl.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    indicatorEl.classList.add("is-ready");

    if (instant) {
      // Force reflow before restoring spring/expo transition
      void indicatorEl.offsetWidth;
      indicatorEl.style.transition = "";
    }
  }

  function refresh() {
    if (currentTarget && containerEl.contains(currentTarget)) {
      moveTo(currentTarget, true);
    }
  }

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => refresh());
    ro.observe(containerEl);
  }
  window.addEventListener("resize", refresh, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => refresh());
  }

  return { moveTo, refresh };
}
