---
name: moviehub-seo
description: Optimize and audit technical SEO, Edge SSR metadata, human-written copy, Schema.org JSON-LD, XML sitemaps, and AI search readiness for moviehub.stream. Use when editing SEO metadata, sitemaps, robots.txt, Cloudflare Worker SSR routes, or Search Console readiness for Movie Hub.
---

# MovieHub SEO & Search Readiness

Specialized SEO workflow for `moviehub.stream` combining `claude-seo` (`seo-technical`, `seo-schema`, `seo-sitemap`, `seo-content`) and `geo-audit` standards with Cloudflare Workers Edge SSR.

## Architecture Principles

1. **Canonical Host Consolidation**: All requests to `www.moviehub.stream` return `301` redirects to `https://moviehub.stream/...`. Every indexable page carries a self-referencing `<link rel="canonical">`.
2. **Edge SSR + Client Parity**: Cloudflare Worker (`cloudflare/worker.js`) uses `HTMLRewriter` to inject page-specific `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph/Twitter metadata, `<h1>` heading, editorial lead, and `CollectionPage` + `BreadcrumbList` JSON-LD on clean hub URLs (`/movies`, `/web-series`, `/anime`, `/live-sports`, `/bangladeshi-movies`, etc.) before serving HTML. Client routing in `web/app.js` mirrors identical titles and canonical URLs.
3. **Google Search Console Clean Sitemaps**:
   - Use clean canonical HTTPS hub URLs in `web/sitemap.xml` and index via `web/sitemap-index.xml`.
   - Never use deprecated `<priority>` or `<changefreq>` tags, and restrict `<image:image>` to `<image:loc>`.
   - Update `<lastmod>` in W3C Datetime (`YYYY-MM-DD`) only when content changes meaningfully.
4. **People-First Natural Copy**: Write fluent, accurate copy across `<title>` (50-65 chars), `<meta description>` (140-160 chars), hero copy, FAQ, and editorial guides without keyword stuffing or back-button hijacking.
5. **AI & Crawler Access**: Keep Google, Bing, and search-citation AI bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Applebot`) permitted in `web/robots.txt`, aligned with `web/llms.txt`.

## Validation Workflow

Run the deterministic validator before committing or deploying SEO changes:

```bash
python3 .agents/skills/moviehub-seo/scripts/validate_seo.py
```

### Verification Checklist

- [ ] `web/sitemap.xml` and `web/sitemap-index.xml` parse as valid XML with HTTPS URLs and no deprecated tags
- [ ] `web/robots.txt` declares canonical `https://moviehub.stream/sitemap.xml` and `https://moviehub.stream/sitemap-index.xml`
- [ ] Every `<script type="application/ld+json">` block in `web/index.html` parses cleanly with required `@context` and `@type`
- [ ] `<meta name="viewport">` does not disable zoom (`no user-scalable=no` / `maximum-scale=1.0`)
- [ ] All clean hub routes declared in `web/sitemap.xml` exist in `cloudflare/worker.js` SSR route metadata table
- [ ] Live checks confirm `301` from `www.moviehub.stream` and HTTP `200` with unique `<title>` and self-referencing canonical on hub routes
