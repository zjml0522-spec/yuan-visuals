/**
 * Digital Products Showcase renderer with 3D Floating KDP Book Cabinet
 * and interactive Sample Prompts Preview modal.
 */

import { createModal } from "./modal.js";
import { copyWithFeedback } from "./clipboard.js";
import { bind3DBook } from "./motion-choreography.js";

const CHECK_ICON_SVG = `
  <svg class="product-card__check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

const EXTERNAL_ICON_SVG = `
  <svg class="btn__icon-ext" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <path d="M6 14L14 6M8 6h6v6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
`;

function createHighlightList(highlights = []) {
  const ul = document.createElement("ul");
  ul.className = "product-card__highlights";
  highlights.forEach((line) => {
    const li = document.createElement("li");
    li.innerHTML = CHECK_ICON_SVG;
    const span = document.createElement("span");
    span.textContent = line;
    li.appendChild(span);
    ul.appendChild(li);
  });
  return ul;
}

function createExternalCta(label, url, variant = "btn--light") {
  const link = document.createElement("a");
  link.className = `btn ${variant}`;
  link.dataset.magnetic = "true";
  link.href = url;
  if (/^https?:\/\//i.test(url)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  const span = document.createElement("span");
  span.textContent = label;
  link.appendChild(span);
  link.insertAdjacentHTML("beforeend", EXTERNAL_ICON_SVG);
  return link;
}

export async function initProducts(config) {
  const container = document.getElementById("products-grid");
  const promptDialogEl = document.getElementById("prompt-modal");
  const promptListEl = document.getElementById("prompt-modal-list");
  const promptTitleEl = document.getElementById("prompt-modal-title");
  const promptSubtitleEl = document.getElementById("prompt-modal-subtitle");

  if (!container) return;

  const promptModal = promptDialogEl ? createModal(promptDialogEl) : null;

  function openPromptPreview(product, openerBtn) {
    if (!promptModal || !promptListEl) return;

    if (promptTitleEl) {
      promptTitleEl.textContent = `${product.title} — Sample Prompts`;
    }
    if (promptSubtitleEl) {
      promptSubtitleEl.textContent =
        "Copy any prompt blueprint below and apply it to your own photograph to build a cohesive series.";
    }

    promptListEl.innerHTML = "";
    const samples = product.samplePrompts || [];

    samples.forEach((sample) => {
      const card = document.createElement("article");
      card.className = "prompt-item";

      const head = document.createElement("div");
      head.className = "prompt-item__head";

      const titleGroup = document.createElement("div");
      titleGroup.className = "prompt-item__title-group";

      const title = document.createElement("h3");
      title.className = "prompt-item__title";
      title.textContent = sample.title;

      const tag = document.createElement("span");
      tag.className = "badge badge--electric";
      tag.textContent = sample.tag;

      titleGroup.append(title, tag);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn--ghost btn--sm prompt-copy-btn";
      copyBtn.setAttribute("aria-label", `Copy prompt: ${sample.title}`);
      copyBtn.innerHTML = `<span data-copy-label>Copy</span>`;
      copyBtn.addEventListener("click", () => {
        copyWithFeedback(copyBtn, sample.prompt, `Copied "${sample.title}"`);
      });

      head.append(titleGroup, copyBtn);

      if (sample.image) {
        const thumbWrap = document.createElement("div");
        thumbWrap.className = "prompt-item__thumb-wrap";
        const thumb = document.createElement("img");
        thumb.className = "prompt-item__thumb";
        thumb.src = sample.image;
        thumb.alt = sample.imageAlt || `${sample.title} visual reference`;
        thumb.loading = "lazy";
        thumbWrap.appendChild(thumb);
        card.append(head, thumbWrap);
      } else {
        card.append(head);
      }

      const pre = document.createElement("pre");
      pre.className = "prompt-item__code";
      pre.textContent = sample.prompt;

      card.append(pre);
      promptListEl.appendChild(card);
    });

    promptModal.open(openerBtn);
  }

  try {
    const response = await fetch(config.productsUrl || "data/products.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading products catalog`);
    }
    const payload = await response.json();
    const products = payload.products || [];

    container.innerHTML = "";

    products.forEach((product) => {
      const isFeatured = Boolean(product.featured);
      const isLive = product.status === "live" && Boolean(product.url);

      const article = document.createElement("article");
      article.className = isFeatured ? "product-card product-card--featured" : "product-card";
      article.dataset.productId = product.id;

      const content = document.createElement("div");
      content.className = "product-card__content";

      const topRow = document.createElement("div");
      topRow.className = "product-card__top";

      const badgeGroup = document.createElement("div");
      badgeGroup.className = "product-card__badges";

      const badge = document.createElement("span");
      badge.className = isFeatured ? "badge badge--electric" : "badge";
      badge.textContent = product.badge;
      badgeGroup.appendChild(badge);

      if (!isLive) {
        const soonBadge = document.createElement("span");
        soonBadge.className = "badge badge--flame";
        soonBadge.textContent = product.comingSoonLabel || "Coming Soon";
        badgeGroup.appendChild(soonBadge);
      }

      const price = document.createElement("span");
      price.className = "product-card__price";
      price.textContent = isLive ? product.price : product.price === "TBA" ? "In Production" : product.price;

      topRow.append(badgeGroup, price);

      const title = document.createElement("h3");
      title.className = "product-card__title";
      title.textContent = product.title;

      const subtitle = document.createElement("p");
      subtitle.className = "product-card__subtitle";
      subtitle.textContent = product.subtitle;

      const highlights = createHighlightList(product.highlights);

      const actions = document.createElement("div");
      actions.className = "product-card__actions";

      if (isLive) {
        actions.appendChild(createExternalCta(product.ctaLabel || "Explore", product.url, "btn--light"));
      } else if (product.notifyUrl) {
        const notifyBtn = document.createElement("a");
        notifyBtn.className = "btn btn--secondary";
        notifyBtn.dataset.magnetic = "true";
        notifyBtn.href = product.notifyUrl;
        notifyBtn.textContent = product.notifyLabel || "Notify Me";
        actions.appendChild(notifyBtn);
      }

      if (Array.isArray(product.samplePrompts) && product.samplePrompts.length > 0) {
        const previewBtn = document.createElement("button");
        previewBtn.type = "button";
        previewBtn.className = isLive ? "btn btn--secondary" : "btn btn--primary";
        previewBtn.dataset.magnetic = "true";
        previewBtn.dataset.promptPreviewTrigger = "true";
        previewBtn.textContent = product.previewLabel || "Preview prompts";
        previewBtn.addEventListener("click", () => openPromptPreview(product, previewBtn));
        actions.prepend(previewBtn);
      }

      content.append(topRow, title, subtitle, highlights, actions);
      article.appendChild(content);

      // True 3D Floating Book Showcase Cabinet for the Featured KDP eBook
      if (isFeatured && product.cover) {
        const showcase = document.createElement("div");
        showcase.className = "book-showcase";

        const book3d = document.createElement("div");
        book3d.className = "book-3d";

        const spine = document.createElement("div");
        spine.className = "book-3d__spine";
        spine.setAttribute("aria-hidden", "true");

        const pages = document.createElement("div");
        pages.className = "book-3d__pages";
        pages.setAttribute("aria-hidden", "true");

        const face = document.createElement("div");
        face.className = "book-3d__face";

        const img = document.createElement("img");
        img.className = "product-card__cover";
        img.src = product.cover;
        img.alt = product.coverAlt || `${product.title} cover`;
        img.width = product.coverWidth || 1600;
        img.height = product.coverHeight || 2560;
        img.loading = "lazy";

        const glare = document.createElement("div");
        glare.className = "book-3d__glare";
        glare.setAttribute("aria-hidden", "true");

        face.append(img, glare);
        book3d.append(spine, pages, face);

        const floorShadow = document.createElement("div");
        floorShadow.className = "book-3d__shadow";
        floorShadow.setAttribute("aria-hidden", "true");

        showcase.append(book3d, floorShadow);
        article.appendChild(showcase);
        bind3DBook(book3d);
      }

      container.appendChild(article);
    });
  } catch (error) {
    console.warn("Unable to load digital products catalog:", error);
    container.innerHTML = `
      <div class="products-error">
        <p>The digital products catalog could not be loaded right now. You can still find <strong>Turn Your Photos into Art</strong> directly on <a href="https://www.amazon.com/dp/B0HX9GY6TF" target="_blank" rel="noopener noreferrer">Amazon Kindle</a>.</p>
      </div>
    `;
  }
}
