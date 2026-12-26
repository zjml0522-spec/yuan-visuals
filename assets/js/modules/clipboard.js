/**
 * Clipboard copy helper with execCommand fallback and button feedback.
 */

import { showToast } from "./toast.js";

/**
 * Copy text to clipboard.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea method.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  const selection = document.getSelection();
  const prevRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  textarea.focus();
  textarea.select();

  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }

  textarea.remove();
  if (prevRange && selection) {
    selection.removeAllRanges();
    selection.addRange(prevRange);
  }
  return ok;
}

/**
 * Copy text and update a trigger button label to "Copied" for 1.6s + show toast.
 * @param {HTMLButtonElement} button
 * @param {string} text
 * @param {string} toastMessage
 */
export async function copyWithFeedback(button, text, toastMessage = "Copied to clipboard") {
  const success = await copyToClipboard(text);
  if (!success) {
    showToast("Unable to copy automatically — please select and copy manually.");
    return;
  }

  const labelEl = button.querySelector("[data-copy-label]") || button;
  const originalLabel = button.dataset.originalLabel || labelEl.textContent.trim();
  button.dataset.originalLabel = originalLabel;

  if (button._copyResetTimer) {
    window.clearTimeout(button._copyResetTimer);
  }

  labelEl.textContent = "Copied";
  button.classList.add("is-copied");
  showToast(toastMessage);

  button._copyResetTimer = window.setTimeout(() => {
    labelEl.textContent = originalLabel;
    button.classList.remove("is-copied");
    button._copyResetTimer = null;
  }, 1600);
}
