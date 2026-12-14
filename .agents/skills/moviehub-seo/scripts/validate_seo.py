#!/usr/bin/env python3
"""Deterministic SEO validator for moviehub.stream static assets and Edge SSR routes."""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
WEB = ROOT / "web"
WORKER = ROOT / "cloudflare" / "worker.js"

DEPRECATED_SITEMAP_TAGS = ("<priority>", "<changefreq>", "<image:title>", "<image:caption>")


def fail(msg: str) -> None:
    print(f"FAIL: {msg}", file=sys.stderr)
    sys.exit(1)


def validate_sitemaps() -> list[str]:
    sitemap_path = WEB / "sitemap.xml"
    index_path = WEB / "sitemap-index.xml"

    for p in (sitemap_path, index_path):
        if not p.exists():
            fail(f"Missing required sitemap file: {p}")

    sitemap_text = sitemap_path.read_text(encoding="utf-8")
    for bad in DEPRECATED_SITEMAP_TAGS:
        if bad in sitemap_text:
            fail(f"Deprecated sitemap tag {bad} found in {sitemap_path}")

    index_root = ET.fromstring(index_path.read_text(encoding="utf-8"))
    if not index_root.tag.endswith("sitemapindex"):
        fail("sitemap-index.xml root must be <sitemapindex>")

    url_root = ET.fromstring(sitemap_text)
    if not url_root.tag.endswith("urlset"):
        fail("sitemap.xml root must be <urlset>")

    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [el.text.strip() for el in url_root.findall("sm:url/sm:loc", ns) if el.text]
    if not locs:
        fail("sitemap.xml has zero <loc> entries")
    for loc in locs:
        if not loc.startswith("https://moviehub.stream/"):
            fail(f"Non-canonical URL in sitemap.xml: {loc}")
        if "?" in loc:
            fail(f"Query-parameter URL in sitemap.xml (prefer clean canonical routes): {loc}")

    print(f"OK: sitemaps valid ({len(locs)} canonical URLs in sitemap.xml)")
    return locs


def validate_robots() -> None:
    robots = (WEB / "robots.txt").read_text(encoding="utf-8")
    if "Sitemap: https://moviehub.stream/sitemap.xml" not in robots:
        fail("robots.txt missing canonical sitemap.xml declaration")
    if "www.moviehub.stream/sitemap.xml" in robots:
        fail("robots.txt contains non-canonical www sitemap declaration")
    print("OK: robots.txt valid")


def validate_index_html() -> None:
    html = (WEB / "index.html").read_text(encoding="utf-8")

    viewport_match = re.search(r'<meta\s+name="viewport"[^>]*content="([^"]+)"', html, re.S)
    if not viewport_match:
        fail("Missing viewport meta tag in web/index.html")
    vp = viewport_match.group(1).lower()
    if "user-scalable=no" in vp or "maximum-scale=1" in vp:
        fail("Viewport blocks pinch-zoom (user-scalable=no or maximum-scale=1)")

    if '<link rel="canonical" href="https://moviehub.stream/"' not in html:
        fail("Missing canonical tag for https://moviehub.stream/ in web/index.html")

    h1s = re.findall(r"<h1\b[^>]*>.*?</h1>", html, re.S)
    if len(h1s) != 1:
        fail(f"Expected strictly 1 <h1> in web/index.html, found {len(h1s)}")

    ld_blocks = re.findall(
        r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S
    )
    if not ld_blocks:
        fail("No JSON-LD structured data found in web/index.html")
    for idx, block in enumerate(ld_blocks):
        parsed = json.loads(block)
        if parsed.get("@context") != "https://schema.org":
            fail(f"JSON-LD block {idx} missing @context https://schema.org")

    print(f"OK: index.html viewport, canonical, and {len(ld_blocks)} JSON-LD block(s) valid")


def validate_worker_routes(sitemap_locs: list[str]) -> None:
    worker_js = WORKER.read_text(encoding="utf-8")
    if "www.moviehub.stream" not in worker_js or "301" not in worker_js:
        fail("cloudflare/worker.js missing 301 canonical www redirect")

    slugs = []
    for loc in sitemap_locs:
        path = loc.replace("https://moviehub.stream", "")
        if path in ("/", "/privacy.html", "/terms.html", "/dmca.html"):
            continue
        slugs.append(path)

    for slug in slugs:
        if f'"{slug}"' not in worker_js and f"'{slug}'" not in worker_js:
            fail(f"Sitemap route {slug} is missing from cloudflare/worker.js SEO_ROUTES")

    print(f"OK: cloudflare/worker.js covers all {len(slugs)} clean sitemap SEO routes")


def main() -> None:
    locs = validate_sitemaps()
    validate_robots()
    validate_index_html()
    validate_worker_routes(locs)
    print("ALL SEO VALIDATION CHECKS PASSED")


if __name__ == "__main__":
    main()
