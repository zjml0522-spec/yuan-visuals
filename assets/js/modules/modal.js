/**
 * Shared accessible native <dialog> modal controller with fluid enter & exit animations.
 * Features: backdrop click close, Escape close with animated exit, Tab/Shift+Tab focus trap,
 * body scroll lock, reduced-motion respect, and restoring focus to the invoking element.
 */

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const EXIT_DURATION_MS = 200;

/**
 * @param {HTMLDialogElement} dialogEl
 * @param {{ onClose?: () => void, onKeyDown?: (e: KeyboardEvent) => void }} [options]
 */
export function createModal(dialogEl, options = {}) {
  let openerEl = null;
  let isClosing = false;
  let closeTimer = null;

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function getFocusable() {
    return Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement
    );
  }

  function handleKeyDown(event) {
    if (!dialogEl.open || isClosing) return;

    if (event.key === "Tab") {
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    if (typeof options.onKeyDown === "function") {
      options.onKeyDown(event);
    }
  }

  function handleBackdropClick(event) {
    if (event.target === dialogEl) {
      close();
    }
  }

  function handleCancel(event) {
    // Intercept native Esc close so exit animation runs smoothly
    event.preventDefault();
    close();
  }

  function handleCloseEvent() {
    isClosing = false;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    dialogEl.classList.remove("is-open", "is-closing");
    document.body.classList.remove("is-scroll-locked");
    if (window.__studioLenis) window.__studioLenis.start();

    if (typeof options.onClose === "function") {
      options.onClose();
    }
    if (openerEl && typeof openerEl.focus === "function") {
      openerEl.focus();
    }
    openerEl = null;
  }

  dialogEl.addEventListener("click", handleBackdropClick);
  dialogEl.addEventListener("keydown", handleKeyDown);
  dialogEl.addEventListener("cancel", handleCancel);
  dialogEl.addEventListener("close", handleCloseEvent);

  const closeButtons = dialogEl.querySelectorAll("[data-modal-close]");
  closeButtons.forEach((btn) => {
    btn.addEventListener("click", () => close());
  });

  function open(triggerEl = document.activeElement) {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    isClosing = false;
    openerEl = triggerEl instanceof HTMLElement ? triggerEl : null;

    dialogEl.classList.remove("is-closing", "is-open");
    if (!dialogEl.open) {
      dialogEl.showModal();
    }
    document.body.classList.add("is-scroll-locked");
    if (window.__studioLenis) window.__studioLenis.stop();

    if (prefersReducedMotion()) {
      dialogEl.classList.add("is-open");
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          dialogEl.classList.add("is-open");
        });
      });
    }

    const closeBtn = dialogEl.querySelector("[data-modal-close]");
    if (closeBtn instanceof HTMLElement) {
      closeBtn.focus();
    } else {
      const focusable = getFocusable();
      if (focusable[0]) focusable[0].focus();
    }
  }

  function close() {
    if (!dialogEl.open || isClosing) return;

    if (prefersReducedMotion()) {
      dialogEl.close();
      return;
    }

    isClosing = true;
    dialogEl.classList.remove("is-open");
    dialogEl.classList.add("is-closing");

    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      if (dialogEl.open) {
        dialogEl.close();
      }
    }, EXIT_DURATION_MS);
  }

  return {
    open,
    close,
    isOpen: () => dialogEl.open && !isClosing,
    element: dialogEl,
  };
}
