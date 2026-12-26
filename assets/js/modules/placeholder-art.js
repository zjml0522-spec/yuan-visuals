/**
 * Deterministic editorial SVG poster generator for Visual Breakdowns gallery items.
 * Produces crisp dark-studio architectural / motion-graph / isometric SVG artwork
 * whenever a gallery item's `image` is null.
 */

const posterCache = new Map();

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function escapeXml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderCutawayArtwork(seed, item) {
  const offset = (seed % 5) * 4;
  return `
    <!-- Isometric exploded layers -->
    <g transform="translate(400, 290)">
      <g opacity="0.22">
        <line x1="0" y1="-195" x2="0" y2="195" stroke="#ECE8E1" stroke-dasharray="4 6" stroke-width="1"/>
      </g>
      <!-- Base plate -->
      <g transform="translate(0, ${102 + offset * 0.4})">
        <polygon points="0,-52 168,0 0,52 -168,0" fill="#181714" stroke="#ECE8E1" stroke-opacity="0.32" stroke-width="1.2"/>
        <polygon points="0,-34 110,0 0,34 -110,0" fill="none" stroke="#ECE8E1" stroke-opacity="0.16" stroke-width="1"/>
      </g>
      <!-- Mid mechanical layer -->
      <g transform="translate(0, 26)">
        <polygon points="0,-52 168,0 0,52 -168,0" fill="#1F1E1A" stroke="#ECE8E1" stroke-opacity="0.52" stroke-width="1.3"/>
        <ellipse cx="0" cy="0" rx="76" ry="26" fill="none" stroke="#FF5B2E" stroke-width="1.6"/>
        <ellipse cx="0" cy="0" rx="44" ry="15" fill="none" stroke="#ECE8E1" stroke-opacity="0.5" stroke-width="1"/>
      </g>
      <!-- Upper optical/ring layer -->
      <g transform="translate(0, -48)">
        <polygon points="0,-52 168,0 0,52 -168,0" fill="#151412" fill-opacity="0.88" stroke="#ECE8E1" stroke-opacity="0.45" stroke-width="1.2"/>
        <ellipse cx="0" cy="0" rx="92" ry="30" fill="#FF5B2E" fill-opacity="0.09" stroke="#ECE8E1" stroke-opacity="0.7" stroke-width="1.2"/>
      </g>
      <!-- Top cap -->
      <g transform="translate(0, ${-118 - offset * 0.3})">
        <polygon points="0,-42 136,0 0,42 -136,0" fill="#23211C" stroke="#ECE8E1" stroke-opacity="0.8" stroke-width="1.4"/>
        <circle cx="0" cy="0" r="6" fill="#FF5B2E"/>
      </g>
      <!-- Callout leader lines -->
      <g stroke="#ECE8E1" stroke-opacity="0.55" stroke-width="1" fill="none">
        <polyline points="140,-48 212,-86 276,-86"/>
        <polyline points="-148,26 -218,56 -278,56"/>
        <circle cx="140" cy="-48" r="3" fill="#FF5B2E" stroke="none"/>
        <circle cx="-148" cy="26" r="3" fill="#ECE8E1" stroke="none"/>
      </g>
      <text x="220" y="-94" fill="#ECE8E1" font-family="monospace" font-size="11" letter-spacing="1.4">Z-RIG // 04 LAYERS</text>
      <text x="-278" y="48" fill="#8F8A82" font-family="monospace" font-size="11" letter-spacing="1.4">${escapeXml(item.duration || "00:18")}</text>
    </g>
  `;
}

function renderMotionArtwork(seed) {
  const bend = 48 + (seed % 40);
  return `
    <!-- AE Speed Graph & Bezier Motion Path -->
    <g transform="translate(70, 96)">
      <!-- Timeline ticks -->
      <g stroke="#ECE8E1" stroke-opacity="0.16" stroke-width="1">
        <line x1="0" y1="0" x2="660" y2="0"/>
        ${Array.from({ length: 12 }, (_, i) => {
          const x = i * 60;
          return `<line x1="${x}" y1="0" x2="${x}" y2="12"/><line x1="${x}" y1="20" x2="${x}" y2="380" stroke-opacity="0.06"/>`;
        }).join("")}
      </g>
      <!-- Playhead -->
      <line x1="360" y1="-6" x2="360" y2="395" stroke="#FF5B2E" stroke-width="1.4"/>
      <polygon points="354,-10 366,-10 360,0" fill="#FF5B2E"/>

      <!-- Secondary velocity curve -->
      <path d="M 30 320 C 160 320, 210 ${150 + bend * 0.4}, 360 155 C 470 155, 530 280, 630 280"
        fill="none" stroke="#ECE8E1" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="5 5"/>

      <!-- Primary Bezier motion curve -->
      <path d="M 30 330 C 175 330, 215 ${72 + bend * 0.3}, 360 110 C 460 136, 515 265, 630 220"
        fill="none" stroke="#ECE8E1" stroke-width="2.4"/>

      <!-- Tangent handles -->
      <g stroke="#FF5B2E" stroke-width="1.2">
        <line x1="255" y1="84" x2="455" y2="136"/>
        <circle cx="255" cy="84" r="4" fill="#0B0B0A"/>
        <circle cx="455" cy="136" r="4" fill="#0B0B0A"/>
      </g>

      <!-- Keyframe diamonds -->
      <g fill="#ECE8E1">
        <rect x="24" y="324" width="12" height="12" transform="rotate(45 30 330)"/>
        <rect x="353" y="103" width="14" height="14" fill="#FF5B2E" transform="rotate(45 360 110)"/>
        <rect x="624" y="214" width="12" height="12" transform="rotate(45 630 220)"/>
      </g>

      <!-- Bottom track bars -->
      <g transform="translate(0, 355)">
        <rect x="30" y="0" width="330" height="14" rx="2" fill="#23221D" stroke="#ECE8E1" stroke-opacity="0.24"/>
        <rect x="270" y="22" width="360" height="14" rx="2" fill="#FF5B2E" fill-opacity="0.2" stroke="#FF5B2E" stroke-opacity="0.65"/>
      </g>
    </g>
  `;
}

function renderTitleSequenceArtwork(seed, item) {
  const words = item.title.split(" ");
  const line1 = words.slice(0, 2).join(" ");
  const line2 = words.slice(2).join(" ") || "Sequence";
  const accentX = 96 + (seed % 3) * 18;
  return `
    <!-- Swiss 12-column editorial type grid -->
    <g>
      ${Array.from({ length: 6 }, (_, i) => {
        const x = 64 + i * 134;
        return `<line x1="${x}" y1="60" x2="${x}" y2="540" stroke="#ECE8E1" stroke-opacity="0.08" stroke-width="1"/>`;
      }).join("")}
      <line x1="64" y1="188" x2="736" y2="188" stroke="#ECE8E1" stroke-opacity="0.18"/>
      <line x1="64" y1="422" x2="736" y2="422" stroke="#ECE8E1" stroke-opacity="0.18"/>

      <rect x="${accentX}" y="138" width="48" height="4" fill="#FF5B2E"/>
      <text x="88" y="286" fill="#ECE8E1" font-family="Georgia, serif" font-size="68" letter-spacing="-1.8">${escapeXml(line1)}</text>
      <text x="150" y="366" fill="#ECE8E1" fill-opacity="0.82" font-family="Georgia, serif" font-style="italic" font-size="66" letter-spacing="-1.5">${escapeXml(line2)}</text>

      <rect x="88" y="446" width="210" height="36" fill="none" stroke="#ECE8E1" stroke-opacity="0.28"/>
      <text x="104" y="469" fill="#8F8A82" font-family="monospace" font-size="12" letter-spacing="1.6">24 FPS // GRID 12C</text>
    </g>
  `;
}

function renderAiArtArtwork(seed) {
  const shift = (seed % 6) * 12;
  return `
    <!-- Painterly geometric horizon study -->
    <defs>
      <linearGradient id="aiSky${seed}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1A222E"/>
        <stop offset="55%" stop-color="#4A3A3A"/>
        <stop offset="100%" stop-color="#C8754E"/>
      </linearGradient>
      <linearGradient id="aiGround${seed}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E1D19"/>
        <stop offset="100%" stop-color="#0E0E0D"/>
      </linearGradient>
    </defs>
    <g transform="translate(76, 78)">
      <rect x="0" y="0" width="648" height="444" fill="url(#aiSky${seed})" stroke="#ECE8E1" stroke-opacity="0.22"/>
      <circle cx="${445 - shift}" cy="158" r="54" fill="#FF5B2E" fill-opacity="0.88"/>
      <circle cx="${445 - shift}" cy="158" r="96" fill="#FF5B2E" fill-opacity="0.16"/>
      <path d="M 0 302 Q 160 ${210 + shift * 0.4}, 320 278 T 648 250 L 648 444 L 0 444 Z" fill="#1C2229"/>
      <path d="M 0 344 Q 210 296, 410 356 T 648 320 L 648 444 L 0 444 Z" fill="url(#aiGround${seed})"/>
      <!-- Brushstroke accents -->
      <rect x="86" y="102" width="132" height="10" rx="5" fill="#ECE8E1" fill-opacity="0.22" transform="rotate(-7 86 102)"/>
      <rect x="260" y="218" width="168" height="12" rx="6" fill="#ECE8E1" fill-opacity="0.14" transform="rotate(4 260 218)"/>
      <rect x="404" y="366" width="142" height="8" rx="4" fill="#FF5B2E" fill-opacity="0.55"/>
    </g>
  `;
}

/**
 * Return a data URI SVG poster tailored to the breakdown item's category.
 * @param {object} item
 * @returns {string}
 */
export function getGalleryPoster(item) {
  const key = `${item.id}:${item.category}`;
  if (posterCache.has(key)) return posterCache.get(key);

  const seed = hashString(key);
  let inner = "";
  if (item.category === "3D Cutaway") {
    inner = renderCutawayArtwork(seed, item);
  } else if (item.category === "Motion Breakdown") {
    inner = renderMotionArtwork(seed);
  } else if (item.category === "Title Sequence") {
    inner = renderTitleSequenceArtwork(seed, item);
  } else {
    inner = renderAiArtArtwork(seed);
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
      <rect width="800" height="600" fill="#121210"/>
      <!-- Subtle registration corner ticks -->
      <g stroke="#ECE8E1" stroke-opacity="0.28" stroke-width="1">
        <path d="M 24 42 L 24 24 L 42 24" fill="none"/>
        <path d="M 758 24 L 776 24 L 776 42" fill="none"/>
        <path d="M 24 558 L 24 576 L 42 576" fill="none"/>
        <path d="M 758 576 L 776 576 L 776 558" fill="none"/>
      </g>
      ${inner}
      <text x="34" y="556" fill="#8F8A82" font-family="monospace" font-size="11" letter-spacing="1.6">${escapeXml(item.category.toUpperCase())} // ${escapeXml(item.year)}</text>
      <text x="766" y="556" text-anchor="end" fill="#8F8A82" font-family="monospace" font-size="11" letter-spacing="1.6">YUAN VISUALS</text>
    </svg>
  `.trim();

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  posterCache.set(key, uri);
  return uri;
}
