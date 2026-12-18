/**
 * Cloudflare Worker entrypoint for moviehub.stream (netmirror-plus)
 * - Enforces canonical host (301 www.moviehub.stream -> moviehub.stream)
 * - Routes /api/* and /tmdb/* to serverless API handlers
 * - Serves Edge-SSR SEO metadata, canonical links, headings, and JSON-LD
 *   for clean hub routes (/movies, /web-series, /anime, /live-sports, etc.)
 */
import { handler as apiHandler } from "../netlify/functions/api.js";
import { handleAuthAndVipRoutes, syncExpiredSubscriptions } from "./auth.js";

const ORIGIN = "https://moviehub.stream";

const SEO_ROUTES = {
  "/movies": {
    title: "Watch Free Movies Online in HD & 4K | Movie Hub",
    description:
      "Stream new Hollywood, Bollywood, Bangladeshi, and global movies online in HD & 4K on Movie Hub. Explore curated cinema collections with multi-language audio.",
    keywords:
      "watch movies online, new movies site, free HD movies, 4K movies, Hollywood movies, Bollywood movies, Movie Hub",
    h1: "Watch Movies Online in HD & 4K",
    lead:
      "Discover curated Hollywood, Bollywood, Bangladeshi, and international feature films ready to stream in crisp HD and 4K with multi-language audio tracks.",
  },
  "/web-series": {
    title: "Watch Trending Web Series & TV Shows Online | Movie Hub",
    description:
      "Binge complete seasons of trending web series, crime thrillers, dramas, and OTT originals online on Movie Hub with fast mirrors and subtitles.",
    keywords:
      "web series online, watch TV series, binge dramas, OTT originals, crime thriller series, Movie Hub",
    h1: "Trending Web Series & TV Shows",
    lead:
      "Stream full seasons of acclaimed international dramas, mysteries, and binge-worthy web series with automatic episode playback and subtitles.",
  },
  "/bangladeshi-movies": {
    title: "Bangladeshi Movies & Movie BD Cinema Online | Movie Hub",
    description:
      "Watch popular Bangladeshi movies, Toofan, Hawa, Surongo, Priyotoma, and Chorki film releases online in HD on Movie Hub.",
    keywords:
      "Bangladeshi movies, Movie BD, Bangla cinema online, Chorki movies, Shakib Khan movies, BD movie site",
    h1: "Bangladeshi Movies & Movie BD Cinema",
    lead:
      "Explore modern Dhallywood blockbusters, Chorki original films, and acclaimed Bengali cinema from Bangladesh in HD.",
  },
  "/bangladeshi-web-series": {
    title: "Bangladeshi Web Series, Chorki & Hoichoi Originals | Movie Hub",
    description:
      "Stream hit Bangladeshi web series including Mohanagar, Karagar, Taqdeer, Kaiser, and Chorki & Hoichoi Bengali drama anthologies online.",
    keywords:
      "Bangladeshi web series, Mohanagar, Karagar, Taqdeer, Chorki originals, Hoichoi Bangla series",
    h1: "Bangladeshi Web Series & Originals",
    lead:
      "Watch top Bangladeshi thrillers and drama series across Chorki and Hoichoi catalogs with fast CDN playback.",
  },
  "/bangladeshi-natok": {
    title: "Bangladeshi Natok, Telefilms & Bangla Drama Serials | Movie Hub",
    description:
      "Watch popular Bangladeshi Natok and Eid telefilms including Bachelor Point, Boro Chele, Punorjonmo, Harkipte, and Sikandar Box in HD on Movie Hub.",
    keywords:
      "Bangladeshi Natok, Bangla Natok HD, Bachelor Point, Boro Chele, Punorjonmo, Harkipte, Bangla Telefilm",
    h1: "Bangladeshi Natok & Telefilms",
    lead:
      "Stream hit Bangladeshi Natok, comedy drama serials, and Eid telefilms online in crisp HD with multi-server fallback.",
  },
  "/west-bengal-movies": {
    title: "West Bengal Movies & Kolkata Bengali Cinema Online | Movie Hub",
    description:
      "Watch top West Bengal movies, Kolkata Bengali cinema, Tollywood blockbusters (Bohurupi, Khadaan, Tekka, Dawshom Awbotaar, Baishe Srabon, Belaseshe) in HD.",
    keywords:
      "West Bengal movies, Kolkata Bengali movies, Tollywood Bengali cinema, SVF movies, Bohurupi, Khadaan, Baishe Srabon, Movie Hub",
    h1: "West Bengal Movies & Kolkata Cinema",
    lead:
      "Stream hit Kolkata Bengali cinema, SVF films, and timeless Satyajit Ray & Tollywood blockbusters in HD.",
  },
  "/west-bengal-web-series": {
    title: "West Bengal Web Series & Hoichoi Originals Online | Movie Hub",
    description:
      "Stream acclaimed West Bengal web series and Hoichoi Kolkata originals including Gora, Mandaar, Eken Babu, Byomkesh, Feluda, and Indubala Bhaater Hotel.",
    keywords:
      "West Bengal web series, Hoichoi web series, Kolkata thriller series, Eken Babu, Byomkesh, Mandaar, Gora, Movie Hub",
    h1: "West Bengal Web Series & Hoichoi",
    lead:
      "Binge complete seasons of popular Hoichoi originals and Kolkata detective, drama, and thriller web series in HD.",
  },
  "/anime": {
    title: "Watch Anime Online Subbed & English Dubbed HD | Movie Hub",
    description:
      "Stream top Japanese anime series and anime films online in HD with English dubbed and original Japanese audio plus subtitles on Movie Hub.",
    keywords:
      "watch anime online, anime dubbed, anime subbed HD, shonen anime, Japanese animation, Movie Hub",
    h1: "Anime Series & Films (Subbed & Dubbed)",
    lead:
      "Stream fan-favorite shonen action, dark fantasy, and classic Japanese animation in crystal-clear HD with subbed and dubbed audio.",
  },
  "/kdrama": {
    title: "Watch Korean K-Dramas & Films Online in HD | Movie Hub",
    description:
      "Stream top-rated Korean dramas, romantic comedies, and South Korean thriller series online with multi-language subtitles on Movie Hub.",
    keywords:
      "watch K-Drama online, Korean drama HD, Korean web series, Seoul cinema, Movie Hub",
    h1: "Korean K-Dramas & Cinema",
    lead:
      "Browse celebrated South Korean romance, thriller, and sci-fi drama series curated with full season tracking.",
  },
  "/live-sports": {
    title: "Live Sports Streaming: Cricket, Football, F1 & NBA | Movie Hub",
    description:
      "Watch 24/7 live sports coverage including IPL & ICC Cricket, Premier League, Champions League, Formula 1, NBA, and UFC on Movie Hub.",
    keywords:
      "live sports stream, live cricket match, IPL live, Premier League stream, Champions League live, NBA F1 stream",
    h1: "24/7 Live Sports & Match Broadcasts",
    lead:
      "Tune in to live cricket, European football, Formula 1, NBA, and combat sports schedules with multi-server HD stream channels.",
  },
  "/trending": {
    title: "Trending Movies & Series Worldwide Right Now | Movie Hub",
    description:
      "See the most-watched trending movies, viral web series, and top cinema releases streaming globally right now on Movie Hub.",
    keywords:
      "trending movies, viral web series, popular shows now, new cinema releases, Movie Hub",
    h1: "Trending Movies & Series Now",
    lead:
      "Stay current with the highest-trending global cinema, viral series, and weekly chart-toppers across every network.",
  },
  "/top-rated": {
    title: "IMDb Top Rated Movies & Acclaimed Classics | Movie Hub",
    description:
      "Explore timeless, critically acclaimed films and highest-rated cinema classics curated for HD & 4K streaming on Movie Hub.",
    keywords:
      "top rated movies, IMDb top movies, acclaimed cinema, best movies of all time, 4K classics",
    h1: "Top Rated Movies & Acclaimed Cinema",
    lead:
      "Watch critically celebrated masterpieces, award-winning dramas, and audience favorites ranked among the highest-rated titles.",
  },
  "/netflix": {
    title: "Netflix Originals Showcase: Films & Series | Movie Hub",
    description:
      "Browse popular Netflix original series, sci-fi thrillers, documentaries, and blockbuster original films indexed cleanly on Movie Hub.",
    keywords:
      "Netflix originals, watch Netflix series, streaming originals showcase, Movie Hub",
    h1: "Netflix Originals Collection",
    lead:
      "Browse global hits, sci-fi sagas, and limited thriller series featured from the Netflix Originals catalog.",
  },
  "/prime-video": {
    title: "Amazon Prime Video Movies & Originals Hub | Movie Hub",
    description:
      "Discover acclaimed Amazon Prime Video original series, Indian thrillers, and Hollywood exclusives ready to watch on Movie Hub.",
    keywords:
      "Prime Video originals, Amazon Prime movies, Mirzapur, The Boys, Prime Video showcase",
    h1: "Prime Video Movies & Originals",
    lead:
      "Explore flagship action series, regional Indian originals, and studio feature releases curated from Prime Video.",
  },
  "/jiohotstar": {
    title: "JioHotstar Shows, Specials & Indian Cinema | Movie Hub",
    description:
      "Stream popular JioHotstar specials, Hindi web series, Disney+ Hotstar originals, and live entertainment hubs on Movie Hub.",
    keywords:
      "JioHotstar streaming, Hotstar specials, Hindi web series, Indian cinema online",
    h1: "JioHotstar Shows & Specials",
    lead:
      "Watch standout Indian thriller series, Hotstar Specials, and family entertainment titles in one fast catalog.",
  },
  "/disney-plus": {
    title: "Disney+, Marvel Studios & Star Wars Collection | Movie Hub",
    description:
      "Watch Disney+ animated classics, Marvel Cinematic Universe blockbusters, and Star Wars series in 4K Ultra HD on Movie Hub.",
    keywords:
      "Disney Plus movies, Marvel Universe streaming, Star Wars series, animated films 4K",
    h1: "Disney+, Marvel & Star Wars",
    lead:
      "Stream superhero epics, Pixar & Disney animated favorites, and sci-fi adventures in crisp Ultra HD.",
  },
  "/hindi-movies": {
    title: "Hindi Movies, Bollywood Hits & Dual-Audio Films | Movie Hub",
    description:
      "Watch latest Bollywood blockbusters, Hindi web series, and Hindi-dubbed global films online in HD on Movie Hub.",
    keywords:
      "Hindi movies online, Bollywood new movies, Hindi dubbed movies, Indian cinema HD",
    h1: "Hindi Movies & Bollywood Blockbusters",
    lead:
      "Stream recent Bollywood releases, suspense thrillers, and dual-audio Hindi dubbed hits with multi-mirror reliability.",
  },
  "/english-movies": {
    title: "English Hollywood Movies & Global Blockbusters | Movie Hub",
    description:
      "Stream top Hollywood English movies, sci-fi epics, crime dramas, and new 2025-2026 theatrical hits in 4K UHD on Movie Hub.",
    keywords:
      "English movies online, Hollywood blockbusters, watch 4K Hollywood films, English cinema",
    h1: "English & Hollywood Blockbusters",
    lead:
      "Watch major studio releases, indie thrillers, and global English-language cinema in Ultra HD.",
  },
  "/tamil-telugu-movies": {
    title: "Tamil & Telugu South Indian Cinema Blockbusters | Movie Hub",
    description:
      "Watch Tollywood & Kollywood action epics, Tamil & Telugu blockbusters, and pan-Indian hits online on Movie Hub.",
    keywords:
      "Tamil movies, Telugu movies, South Indian cinema, Pushpa, RRR, Kalki, Tollywood HD",
    h1: "Tamil & Telugu Blockbuster Cinema",
    lead:
      "Explore high-octane South Indian action films, critically acclaimed Tamil dramas, and Telugu pan-Indian hits.",
  },
  "/action-movies": {
    title: "Watch High-Octane Action & Adventure Movies | Movie Hub",
    description:
      "Stream non-stop action movies, spy thrillers, martial arts epics, and adventure blockbusters in HD & 4K on Movie Hub.",
    keywords:
      "action movies online, spy thrillers, martial arts films, adventure blockbusters 4K",
    h1: "Action & Adventure Cinema",
    lead:
      "Dive into adrenaline-packed action blockbusters, espionage sagas, and stunt-driven cinema classics.",
  },
  "/sci-fi-movies": {
    title: "Sci-Fi & Fantasy Movies and Series Collection | Movie Hub",
    description:
      "Explore mind-bending sci-fi films, space operas, cyberpunk worlds, and epic fantasy series online in 4K on Movie Hub.",
    keywords:
      "sci-fi movies online, fantasy series, space opera cinema, cyberpunk films HD",
    h1: "Sci-Fi & Fantasy Worlds",
    lead:
      "Journey across futuristic dystopias, intergalactic epics, and high-fantasy worlds curated in Ultra HD.",
  },
  "/horror-movies": {
    title: "Horror, Supernatural & Psychological Thrillers | Movie Hub",
    description:
      "Watch spine-chilling horror films, psychological mysteries, and supernatural thriller series online on Movie Hub.",
    keywords:
      "horror movies online, supernatural thrillers, mystery films, scary movies HD",
    h1: "Horror & Mystery Thrillers",
    lead:
      "Stream atmospheric horror movies, ghost mysteries, and suspenseful psychological thrillers on demand.",
  },
  "/comedy-movies": {
    title: "Comedy Movies, Rom-Coms & Feel-Good Classics | Movie Hub",
    description:
      "Laugh along with hit comedy films, romantic comedies, family favorites, and witty sitcom series online on Movie Hub.",
    keywords:
      "comedy movies online, funny films, romantic comedies, feel-good movies HD",
    h1: "Comedy & Feel-Good Cinema",
    lead:
      "Unwind with sharp comedy films, ensemble sitcom favorites, and lighthearted classics across languages.",
  },
};

const QUERY_CANONICAL_MAP = {
  "nav=sports": "/live-sports",
  "cat=trending": "/trending",
  "cat=movies": "/movies",
  "cat=series": "/web-series",
  "cat=anime": "/anime",
  "cat=kdrama": "/kdrama",
  "cat=action": "/action-movies",
  "cat=scifi": "/sci-fi-movies",
  "cat=horror": "/horror-movies",
  "cat=comedy": "/comedy-movies",
  "cat=toprated": "/top-rated",
  "platform=netflix": "/netflix",
  "platform=prime": "/prime-video",
  "platform=primeVideo": "/prime-video",
  "platform=jiohotstar": "/jiohotstar",
  "platform=disney": "/disney-plus",
  "platform=bangladeshi": "/bangladeshi-movies",
  "platform=bd_series": "/bangladeshi-web-series",
  "lang=en": "/english-movies",
  "lang=english": "/english-movies",
  "lang=hi": "/hindi-movies",
  "lang=hindi": "/hindi-movies",
  "lang=tamil_telugu": "/tamil-telugu-movies",
};

function resolveSeoTarget(url) {
  const cleanPath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  if (SEO_ROUTES[cleanPath]) {
    return { path: cleanPath, meta: SEO_ROUTES[cleanPath] };
  }
  if (cleanPath === "/") {
    for (const [key, slug] of Object.entries(QUERY_CANONICAL_MAP)) {
      const [param, val] = key.split("=");
      if (url.searchParams.get(param) === val && SEO_ROUTES[slug]) {
        return { path: slug, meta: SEO_ROUTES[slug] };
      }
    }
  }
  return null;
}

function applyEdgeSeoHtmlRewrite(response, target) {
  const canonicalUrl = `${ORIGIN}${target.path}`;
  const { title, description, keywords, h1, lead } = target.meta;

  const routeJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        isPartOf: { "@id": `${ORIGIN}/#website` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: h1,
            item: canonicalUrl,
          },
        ],
      },
    ],
  });

  return new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .on('meta[name="keywords"]', {
      element(el) {
        el.setAttribute("content", keywords);
      },
    })
    .on("#canonicalTag", {
      element(el) {
        el.setAttribute("href", canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute("content", title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute("content", canonicalUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute("content", title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute("content", description);
      },
    })
    .on("#homeSeoH1", {
      element(el) {
        el.setInnerContent(h1);
      },
    })
    .on("#homeSeoLead", {
      element(el) {
        el.setInnerContent(lead);
      },
    })
    .on("#heroTitle", {
      element(el) {
        el.setInnerContent(h1);
      },
    })
    .on("#heroSynopsis", {
      element(el) {
        el.setInnerContent(lead);
      },
    })
    .on("head", {
      element(el) {
        el.append(`<script type="application/ld+json">${routeJsonLd}</script>`, {
          html: true,
        });
      },
    })
    .transform(response);
}

function buildNetlifyEvent(request, url) {
  const queryStringParameters = {};
  for (const [key, value] of url.searchParams.entries()) {
    queryStringParameters[key] = value;
  }

  const headers = {};
  for (const [key, value] of request.headers.entries()) {
    headers[key] = value;
  }

  return {
    path: url.pathname,
    httpMethod: request.method || "GET",
    headers,
    queryStringParameters,
    body: "",
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Canonical host consolidation: 301 www.moviehub.stream -> moviehub.stream
    if (url.hostname === "www.moviehub.stream" || request.headers.get("host") === "www.moviehub.stream") {
      const targetUrl = `${ORIGIN}${url.pathname}${url.search}`;
      return new Response(null, {
        status: 301,
        headers: {
          Location: targetUrl,
          "Cache-Control": "no-store",
        },
      });
    }

    if (
      pathname === "/api" ||
      pathname.startsWith("/api/") ||
      pathname === "/tmdb" ||
      pathname.startsWith("/tmdb/")
    ) {
      try {
        if (
          pathname.startsWith("/api/auth/") ||
          pathname.startsWith("/api/vip/") ||
          pathname.startsWith("/api/payment/") ||
          pathname.startsWith("/api/admin/")
        ) {
          const authRes = await handleAuthAndVipRoutes(request, env, pathname);
          if (authRes) return authRes;
        }
        const event = buildNetlifyEvent(request, url);
        if (request.method !== "GET" && request.method !== "HEAD") {
          event.body = await request.text();
        }

        const result = await apiHandler(event);
        const status = result?.statusCode || 200;
        const headers = new Headers(result?.headers || {});
        const body =
          status === 204 || status === 304 || request.method === "HEAD"
            ? null
            : result?.isBase64Encoded
              ? Uint8Array.from(atob(result.body || ""), (c) => c.charCodeAt(0))
              : (result?.body ?? "");

        return new Response(body, { status, headers });
      } catch (err) {
        console.error(
          JSON.stringify({
            level: "error",
            event: "api_handler_error",
            path: pathname,
            message: err?.message || String(err),
          })
        );
        return new Response(
          JSON.stringify({
            error: "Internal Server Error",
            message: err?.message || "Unexpected API failure",
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*",
            },
          }
        );
      }
    }

    if (env.ASSETS) {
      if (pathname === "/admin" || pathname === "/admin/") {
        const adminUrl = new URL("/admin.html", url.origin);
        const adminRes = await env.ASSETS.fetch(new Request(adminUrl.toString(), { method: "GET" }));
        if (adminRes.ok) {
          const headers = new Headers(adminRes.headers);
          headers.set("Content-Type", "text/html; charset=utf-8");
          headers.set("X-Robots-Tag", "noindex, nofollow");
          headers.set("Cache-Control", "no-store");
          return new Response(request.method === "HEAD" ? null : adminRes.body, {
            status: 200,
            headers,
          });
        }
      }

      const seoTarget = resolveSeoTarget(url);
      if (seoTarget && (request.method === "GET" || request.method === "HEAD")) {
        try {
          const rootUrl = new URL("/", url.origin);
          const baseRes = await env.ASSETS.fetch(new Request(rootUrl.toString(), { method: "GET" }));
          if (baseRes.ok) {
            const headers = new Headers(baseRes.headers);
            headers.set("Content-Type", "text/html; charset=utf-8");
            headers.set("Cache-Control", "public, max-age=0, must-revalidate");
            headers.set("X-Robots-Tag", "index, follow, max-image-preview:large");
            headers.set("X-Content-Type-Options", "nosniff");
            headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
            if (request.method === "HEAD") {
              if (baseRes.body) await baseRes.body.cancel().catch(() => {});
              return new Response(null, { status: 200, headers });
            }
            const cleanRes = new Response(baseRes.body, { status: 200, headers });
            return applyEdgeSeoHtmlRewrite(cleanRes, seoTarget);
          }
        } catch (seoErr) {
          console.error("Edge SSR rewrite error:", seoErr?.message || seoErr);
        }
      }

      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404 || pathname.includes(".")) {
        if ((pathname.endsWith(".xml") || pathname.endsWith(".xsl")) && assetRes.ok) {
          const headers = new Headers(assetRes.headers);
          headers.set("Content-Type", "application/xml; charset=utf-8");
          return new Response(assetRes.body, { status: assetRes.status, headers });
        }
        return assetRes;
      }

      const rootUrl = new URL("/", url.origin);
      return env.ASSETS.fetch(new Request(rootUrl.toString(), { method: "GET" }));
    }

    return new Response("Not Found", { status: 404 });
  },

  async scheduled(event, env, ctx) {
    if (env?.DB) {
      ctx.waitUntil(syncExpiredSubscriptions(env.DB, Date.now()));
    }
  },
};
