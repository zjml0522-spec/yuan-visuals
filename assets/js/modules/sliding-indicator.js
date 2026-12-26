/**
 * Framer-style layoutId sliding highlight indicator for segmented tabs, navbar pills,
 * and filter chips. Computes exact position and width directly from each active tab's
 * offsetLeft, offsetTop, offsetWidth, and offsetHeight, keeping it pixel-locked across
 * font loads, responsive reflows, and dynamic state transitions.
 */

export function createSlidingIndicator(containerEl) {
  if (!containerEl) {
    return { moveTo: () => {}, hide: () => {}, refresh: () => {} };
  }

  let indicatorEl = containerEl.querySelector(".segmented-control__indicator");
  if (!indicatorEl) {
    indicatorEl = document.createElement("span");
    indicatorEl.className = "segmented-control__indicator";
    indicatorEl.setAttribute("aria-hidden", "true");
    containerEl.prepend(indicatorEl);
  }

  let currentTarget = null;
  let isVisible = false;

  function applyGeometry(targetEl, instant = false) {
    if (!targetEl || !containerEl.contains(targetEl)) return;

    const left = targetEl.offsetLeft;
    const top = targetEl.offsetTop;
    const width = targetEl.offsetWidth;
    const height = targetEl.offsetHeight;

    if (width <= 0 || height <= 0) return;

    // Snap without transition on first appearance or explicit instant updates
    const shouldSnap = instant || !isVisible;
    if (shouldSnap) {
      indicatorEl.style.transition = "none";
    }

    indicatorEl.style.left = `${left}px`;
    indicatorEl.style.top = `${top}px`;
    indicatorEl.style.width = `${width}px`;
    indicatorEl.style.height = `${height}px`;
    indicatorEl.style.transform = "none";
    indicatorEl.classList.add("is-ready");
    isVisible = true;

    if (shouldSnap) {
      void indicatorEl.offsetWidth;
      indicatorEl.style.transition = "";
    }
  }

  function moveTo(targetEl, instant = false) {
    if (!targetEl) return;
    currentTarget = targetEl;
    applyGeometry(targetEl, instant);
  }

  function hide() {
    currentTarget = null;
    isVisible = false;
    indicatorEl.classList.remove("is-ready");
  }

  function refresh() {
    if (currentTarget && containerEl.contains(currentTarget)) {
      applyGeometry(currentTarget, true);
    }
  }

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => refresh());
    ro.observe(containerEl);
    containerEl.querySelectorAll("a, button").forEach((child) => ro.observe(child));
  }

  window.addEventListener("resize", refresh, { passive: true });
  window.addEventListener("load", refresh, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(refresh));
  }

  return { moveTo, hide, refresh };
}
