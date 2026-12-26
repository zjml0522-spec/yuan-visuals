# Yuan Visuals — Portfolio & Digital Products Site

A static, zero-build editorial portfolio and digital-product landing page for **Yuan Visuals** (`@Yuan_Visuals`), an independent AI visual creator and After Effects motion designer.

## Structure

```text
yuan-visuals/
  index.html             Main landing page (SEO, OpenGraph, JSON-LD)
  404.html               Custom dark-studio 404 page
  site-config.js         Central config (brand, socials, slider presets, gallery items)
  data/products.json     Digital products catalog and sample AI prompts
  assets/
    css/                 Modular stylesheets (tokens, base, layout, components, sections)
    js/                  ES modules (no bundler required)
    img/                 Favicon, eBook SVG cover, OG image, and image drop folders
  robots.txt             Crawler directives
  sitemap.xml            XML sitemap
  site.webmanifest       Web app manifest
  .nojekyll              Disables Jekyll processing on GitHub Pages
  _headers               Caching and security headers for Cloudflare Pages
```

## Run Locally

Because the site uses native ES modules (`type="module"`) and `fetch("data/products.json")`, open it through a local HTTP server rather than `file://`:

```bash
# Option 1: Python 3
python -m http.server 5173

# Option 2: Node.js
npx serve -l 5173 .
```

Then visit `http://localhost:5173/`.

## Customize in Seconds

1. **Brand, socials, contact email, slider presets, and breakdowns gallery** — Edit `site-config.js`.
   - Swap placeholder before/after artwork by dropping JPGs into `assets/img/compare/` and replacing `null` with `"assets/img/compare/your-file.jpg"`.
   - Swap breakdown thumbnails by dropping JPGs into `assets/img/gallery/` and setting `image` (and optional `video`) on each gallery entry.
   - Add social links in `socials` (any empty string is automatically hidden).
2. **Products, Gumroad links, and sample prompts** — Edit `data/products.json`.
   - To switch a Coming Soon product live, set `"status": "live"` and add your Gumroad checkout URL to `"url"`.
3. **Production domain & SEO** — Replace `https://yuanvisuals.com` in `site-config.js`, `index.html` (`canonical`, `og:url`, `og:image`, JSON-LD), `robots.txt`, and `sitemap.xml` with your live domain.

## Deploy

### GitHub Pages
1. Push the contents of `yuan-visuals/` to your repository (or `/docs` folder).
2. In GitHub repository **Settings → Pages**, set the source branch and folder.
3. Because all asset URLs are relative and `.nojekyll` is included, the site works on both custom domains and `username.github.io/repo-name/` project subpaths.

### Cloudflare Pages
1. Connect your Git repository in Cloudflare Pages (or drag-and-drop the `yuan-visuals/` folder in Direct Upload).
2. Leave the **Build command** empty and set the **Build output directory** to `/` (or `yuan-visuals` if stored inside a parent repo).
3. Cloudflare Pages automatically applies `_headers` for long-term asset caching and security headers.
