/**
 * Accessible live-region toast notifications with crisp vector check icon.
 */

let regionEl = null;

function ensureRegion() {
  if (regionEl) return regionEl;
  regionEl = document.getElementById("toast-region");
  if (!regionEl) {
    regionEl = document.createElement("div");
    regionEl.id = "toast-region";
    regionEl.className = "toast-region";
    regionEl.setAttribute("role", "status");
    regionEl.setAttribute("aria-live", "polite");
    regionEl.setAttribute("aria-atomic", "true");
    document.body.appendChild(regionEl);
  }
  return regionEl;
}

/**
 * Show a brief studio toast notification.
 * @param {string} message
 * @param {number} durationMs
 */
export function showToast(message, durationMs = 2600) {
  const host = ensureRegion();
  const item = document.createElement("div");
  item.className = "toast";

  item.innerHTML = `
    <svg class="toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `;

  const text = document.createElement("span");
  text.textContent = message;
  item.appendChild(text);
  host.appendChild(item);

  requestAnimationFrame(() => {
    item.classList.add("is-visible");
  });

  window.setTimeout(() => {
    item.classList.remove("is-visible");
    window.setTimeout(() => item.remove(), 260);
  }, durationMs);
}
