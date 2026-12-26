/**
 * Central configuration for Yuan Visuals.
 * Edit links, images, social profiles, comparison presets, and gallery works here.
 * All relative asset paths avoid a leading slash so the site works on both root domains
 * (Cloudflare Pages, custom domain) and project subpaths (GitHub Pages).
 */

const siteConfig = {
  // Brand identity
  brand: {
    name: "Yuan Visuals",
    creator: "Wenyuan Zhao",
    handle: "@Yuan_Visuals",
    tagline: "AI Visual Art & After Effects Motion Breakdowns",
    eyebrow: "Independent AI Visual Studio — Est. by Yuan",
    locationNote: "Working worldwide, async-friendly",
  },

  // Hero widescreen showcase plates (all 1080x608 / 16:9 HD for crisp above-the-fold framing)
  heroShowcase: [
    {
      id: "hero-autumn-gouache",
      label: "Gouache",
      image: "assets/img/gallery/gallery-07-painterly-autumn-river.png",
      alt: "Golden autumn forest river transformed into a luminous plein-air gouache painting with delicate chalk sky notes",
      caption: "Sunlit Larch River — Gouache & Chalk",
      meta: "Painterly Direction · 16:9 Study",
    },
    {
      id: "hero-citadel-ink",
      label: "Architecture",
      image: "assets/img/gallery/gallery-08-architecture-ink-frame.png",
      alt: "Monumental hillside palace framed in photographic color inside an octagonal window extending into fine sepia ink drawing",
      caption: "Himalayan Citadel — Octagonal Ink Frame",
      meta: "Architectural Outpaint · 16:9 Study",
    },
    {
      id: "hero-meadow-ink",
      label: "Ink Frame",
      image: "assets/img/compare/after-01-meadow-ink-frame.png",
      alt: "Alpine meadow photograph transformed into a quatrefoil gouache window extending into archival sepia ink linework",
      caption: "Alpine Meadow — Ink-Frame Outpaint",
      meta: "Photo-to-Art Workflow · 16:9 Study",
    },
  ],

  // Update to your deployed domain (no trailing slash) before publishing sitemap/OG metadata.
  siteUrl: "https://yuanvisuals.com",

  // Primary contact details
  contact: {
    email: "zhaowenyuankyle@gmail.com",
    commissionSubject: "Commission inquiry — Yuan Visuals",
    commissionBody:
      "Hi Yuan,\n\nI'd love to discuss a project:\n- Type (AI Visual Art / AE Motion / 3D Cutaway / Prompt System):\n- Timeline:\n- References or links:\n\nBest,",
  },

  // Social links. Leave a value as an empty string "" to hide that platform automatically.
  socials: {
    x: "https://x.com/Yuan_Visuals",
    instagram: "",
    youtube: "",
    behance: "",
    gumroad: "",
  },

  // Path to the products catalog JSON (relative to index.html)
  productsUrl: "data/products.json",

  // Before / After Interactive Comparison Slider presets (3 aligned 1080x608 HD pairs).
  // Swap any image with your own relative path inside assets/img/compare/.
  compare: {
    before: "assets/img/compare/before-01-meadow.jpg",
    beforeLabel: "Original Photo",
    afterLabel: "AI Art",
    altSubject: "Alpine meadow with grazing cattle and a lone traveler",
    styles: [
      {
        id: "alpine-meadow",
        label: "Alpine Meadow",
        before: "assets/img/compare/before-01-meadow.jpg",
        after: "assets/img/compare/after-01-meadow-ink-frame.png",
        beforeLabel: "Original Photo",
        afterLabel: "Ink-Frame Art",
        width: 1080,
        height: 608,
        aspectRatio: "1080 / 608",
        altSubject: "Alpine meadow with grazing cattle and a lone traveler",
        caption:
          "A sculpted quatrefoil frame holds the emerald hillside in warm painted light while the outer herd and lone observer seamlessly extend into fine sepia-ink contour drawing.",
        technique: "Ink-Frame Outpaint · Quatrefoil Window · Archival Paper",
      },
      {
        id: "city-skyline",
        label: "City Skyline",
        before: "assets/img/compare/before-02-skyline.jpg",
        after: "assets/img/compare/after-02-skyline-ink-frame.png",
        beforeLabel: "Original Photo",
        afterLabel: "Circular Ink Frame",
        width: 1080,
        height: 608,
        aspectRatio: "1080 / 608",
        altSubject: "Waterfront glass skyline across a calm harbour",
        caption:
          "Overcast harbour towers reimagined inside a sunlit circular tondo as flanking skyscrapers and water ripples continue outward in crisp architectural pen-and-ink.",
        technique: "Circular Tondo · Architectural Ink · Golden-Hour Wash",
      },
      {
        id: "mountain-viaduct",
        label: "Mountain Viaduct",
        before: "assets/img/compare/before-03-highway.jpg",
        after: "assets/img/compare/after-03-highway-ink-frame.png",
        beforeLabel: "Original Photo",
        afterLabel: "Alpine Ink Frame",
        width: 1080,
        height: 608,
        aspectRatio: "1080 / 608",
        altSubject: "Twin curved mountain highway viaducts entering pine-covered tunnels",
        caption:
          "Twin curved alpine highway viaducts anchored inside a classic cartouche border while surrounding spruce ridges and snow peaks unfold into topographic ink linework.",
        technique: "Cartouche Frame · Topographic Ink · Seamless Horizon",
      },
    ],
  },

  // Featured Portfolio & Prompt Pack Gallery (8 pure-artwork plates, zero overlaid text).
  // Cards automatically adapt between 3-up portrait rows (3:4) and 2-up widescreen rows (16:9).
  gallery: [
    {
      id: "pointillism-meadow-diptych",
      title: "Highland Pasture — Pointillism Diptych",
      category: "Diptych Studies",
      format: "Pointillism Diptych",
      year: "2026",
      width: 800,
      height: 1067,
      tools: ["Photo-to-Art Workflow", "Pointillism Stipple", "Archival Paper"],
      summary:
        "Top-and-bottom travel diptych pairing an overcast highland cattle pasture photograph with its finely stippled Neo-Impressionist pointillism painting on textured cotton paper.",
      notes:
        "Thousands of discrete olive, ochre, cobalt, and sienna pigment dots preserve every grazing cow and the lone observer while feathering softly into raw cream margins.",
      image: "assets/img/gallery/gallery-01-pointillism-meadow.jpg",
      video: null,
    },
    {
      id: "colored-pencil-meadow",
      title: "Golden Meadow in Colored Pencil",
      category: "Storybook & Gouache",
      format: "Colored Pencil",
      year: "2026",
      width: 1080,
      height: 1440,
      tools: ["Colored-Pencil Workflow", "Paper Grain", "Warm Palette"],
      summary:
        "Full-bleed colored-pencil storybook landscape reimagining the highland herd beneath swirling apricot clouds, snow-dusted blue peaks, and sunlit meadow wildflowers.",
      notes:
        "Layered directional wax-pencil hatching builds tactile sky movement and warm afternoon radiance across cold-press illustration board.",
      image: "assets/img/gallery/gallery-02-colored-pencil-meadow.png",
      video: null,
    },
    {
      id: "colored-pencil-mirror",
      title: "Autumn Rearview — Colored-Pencil Portrait",
      category: "Storybook & Gouache",
      format: "Colored Pencil",
      year: "2026",
      width: 1080,
      height: 1440,
      tools: ["Colored Pencil", "Mirror Framing", "Autumn Color Grade"],
      summary:
        "Intimate road-trip portrait framing a quiet traveler inside a car side-view mirror, rendered entirely in rich colored-pencil strokes across glowing golden larch hills.",
      notes:
        "Contrasts metallic charcoal hatching along the mirror casing against luminous amber, cerulean, and burnt-sienna foliage reflected inside the glass.",
      image: "assets/img/gallery/gallery-03-colored-pencil-mirror.png",
      video: null,
    },
    {
      id: "lake-glide-poster",
      title: "Lake Glide — Gouache Travel Poster",
      category: "Diptych Studies",
      format: "Gouache Poster",
      year: "2026",
      width: 1084,
      height: 1447,
      tools: ["Gouache Poster Style", "Hand Lettering", "Color Simplification"],
      summary:
        "Vertical showcase pairing an action snapshot of a gull banking over a mountain lake with a hand-lettered mid-century gouache travel poster.",
      notes:
        "Distills complex water ripples and rugged cliffs into bold cobalt, cream, and sage brush blocks while preserving the bird's exact banking silhouette.",
      image: "assets/img/gallery/gallery-04-lake-glide-poster.jpg",
      video: null,
    },
    {
      id: "minimalist-highway-diptych",
      title: "Mountain Viaduct — Minimalist Pastel Diptych",
      category: "Diptych Studies",
      format: "Minimalist Pastel",
      year: "2026",
      width: 1080,
      height: 1440,
      tools: ["Shape Reduction", "Pastel Wash", "Editorial Diptych"],
      summary:
        "Editorial before-and-after plate distilling dramatic twin alpine highway viaducts and spruce slopes into serene sage, mist-blue, and terracotta geometric washes.",
      notes:
        "Strips away photographic foliage noise to highlight the sculptural S-curve rhythm of elevated piers entering twin mountain portals.",
      image: "assets/img/gallery/gallery-05-minimalist-highway.png",
      video: null,
    },
    {
      id: "minimalist-river-diptych",
      title: "Autumn Bend — Minimalist River Diptych",
      category: "Diptych Studies",
      format: "Minimalist Editorial",
      year: "2026",
      width: 1080,
      height: 1440,
      tools: ["Reductive Composition", "Matte Paper Texture", "Tonal Balance"],
      summary:
        "Pairs a crisp golden-forest river photograph with a tranquil paper-grain abstraction of interlocking sage hills and a single winding cerulean ribbon.",
      notes:
        "Demonstrates reductive shape translation — condensing dense autumn larch and riverbank texture into five calm tonal planes on warm stock.",
      image: "assets/img/gallery/gallery-06-minimalist-river.png",
      video: null,
    },
    {
      id: "painterly-autumn-river",
      title: "Sunlit Larch River & Chalk Notes",
      category: "Storybook & Gouache",
      format: "Gouache & Chalk",
      year: "2026",
      width: 1080,
      height: 608,
      tools: ["Plein-Air Gouache", "Chalk Line Accents", "Widescreen Frame"],
      summary:
        "Widescreen painterly study transforming a golden autumn river bend into luminous anime-inspired gouache foliage accented with playful white-chalk cloud, sun, and drifting leaf doodles.",
      notes:
        "Balances rich sunlit water reflections and warm amber brushwork with light hand-drawn line accents floating across the sky.",
      image: "assets/img/gallery/gallery-07-painterly-autumn-river.png",
      video: null,
    },
    {
      id: "architecture-ink-frame",
      title: "Himalayan Citadel — Octagonal Ink Frame",
      category: "Ink-Frame Outpaint",
      format: "Architectural Ink Frame",
      year: "2026",
      width: 1080,
      height: 607,
      tools: ["Geometric Masking", "Architectural Ink", "Monograph Framing"],
      summary:
        "Monumental hillside palace anchored in vibrant photographic color inside a crisp octagonal window while its stepped walls, stupas, and snow peaks continue outward in fine sepia ink.",
      notes:
        "Aligns masonry stairways and mountain ridgelines seamlessly across the octagonal border for an archival explorer's monograph aesthetic.",
      image: "assets/img/gallery/gallery-08-architecture-ink-frame.png",
      video: null,
    },
  ],

  // Feature flags
  features: {
    showHeroTimecode: true,
    introSliderSweep: true,
  },
};

export default siteConfig;
