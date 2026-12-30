/**
 * NetMirror Plus - Netlify Serverless API Function
 * Provides instant, autonomous API support on Netlify Edge & Serverless
 */

const crypto = require("crypto");

const PLATFORMS = [
  {
    key: "netflix",
    name: "Netflix",
    subtitle: "Originals & Exclusives",
    badge: "2,200+ Titles",
    count_label: "2,271 Titles",
    color: "#E50914",
    bg_gradient: "linear-gradient(135deg, rgba(229,9,20,0.35) 0%, rgba(20,20,20,0.92) 100%)",
  },
  {
    key: "primeVideo",
    name: "Prime Video",
    subtitle: "Amazon Exclusives",
    badge: "900+ Titles",
    count_label: "907 Titles",
    color: "#00A8E1",
    bg_gradient: "linear-gradient(135deg, rgba(0,168,225,0.35) 0%, rgba(14,25,39,0.92) 100%)",
  },
  {
    key: "jiohotstar",
    name: "JioHotstar",
    subtitle: "Specials, TV Shows & Live Cricket",
    badge: "2,000+ Titles",
    count_label: "2,400+ Titles",
    color: "#0EA5E9",
    bg_gradient: "linear-gradient(135deg, rgba(14,165,233,0.35) 0%, rgba(15,23,42,0.94) 100%)",
  },
  {
    key: "disney",
    name: "Disney+",
    subtitle: "Marvel, Star Wars & Pixar",
    badge: "210+ Titles",
    count_label: "212 Titles",
    color: "#113CCF",
    bg_gradient: "linear-gradient(135deg, rgba(17,60,207,0.35) 0%, rgba(15,42,47,0.92) 100%)",
  },
  {
    key: "appleTV",
    name: "Apple TV+",
    subtitle: "Award-Winning Originals",
    badge: "260+ Titles",
    count_label: "262 Titles",
    color: "#A2AAAD",
    bg_gradient: "linear-gradient(135deg, rgba(162,170,173,0.25) 0%, rgba(16,17,20,0.92) 100%)",
  },
  {
    key: "hulu",
    name: "Hulu",
    subtitle: "Exclusive Series & Docs",
    badge: "250+ Titles",
    count_label: "259 Titles",
    color: "#1CE783",
    bg_gradient: "linear-gradient(135deg, rgba(28,231,131,0.3) 0%, rgba(14,51,57,0.92) 100%)",
  },
  {
    key: "zee5",
    name: "Zee5",
    subtitle: "Indian Cinema & Blockbusters",
    badge: "240+ Titles",
    count_label: "248 Titles",
    color: "#8230C6",
    bg_gradient: "linear-gradient(135deg, rgba(130,48,198,0.35) 0%, rgba(13,31,54,0.92) 100%)",
  },
  {
    key: "viu",
    name: "Viu",
    subtitle: "Asian Dramas & Shows",
    badge: "220+ Titles",
    count_label: "222 Titles",
    color: "#FAAF00",
    bg_gradient: "linear-gradient(135deg, rgba(250,175,0,0.3) 0%, rgba(60,51,29,0.92) 100%)",
  },
  {
    key: "vivamax",
    name: "Vivamax",
    subtitle: "Filipino Exclusives",
    badge: "100+ Titles",
    count_label: "104 Titles",
    color: "#E85D04",
    bg_gradient: "linear-gradient(135deg, rgba(232,93,4,0.35) 0%, rgba(52,35,16,0.92) 100%)",
  },
  {
    key: "hoichoi",
    name: "Hoichoi",
    subtitle: "Bengali Originals & Series",
    badge: "380+ Titles",
    count_label: "389 Titles",
    color: "#EF4444",
    bg_gradient: "linear-gradient(135deg, rgba(239,68,68,0.35) 0%, rgba(45,18,18,0.92) 100%)",
  },
  {
    key: "hindi_series",
    name: "Hindi Web Series",
    subtitle: "Indian Hindi TV & OTT Series",
    badge: "500+ Series",
    count_label: "540 Titles",
    color: "#EAB308",
    bg_gradient: "linear-gradient(135deg, rgba(234,179,8,0.35) 0%, rgba(45,35,10,0.94) 100%)",
  },
  {
    key: "bd_natok",
    name: "Bangla Natok & Telefilm",
    subtitle: "Bangladeshi Drama & Comedy",
    badge: "350+ Natoks",
    count_label: "350+ Titles",
    color: "#14B8A6",
    bg_gradient: "linear-gradient(135deg, rgba(20,184,166,0.35) 0%, rgba(10,36,34,0.94) 100%)",
  },
  {
    key: "bangladeshi",
    name: "Chorki & BD",
    subtitle: "Bangladeshi Movies & Series",
    badge: "2,450+ Titles",
    count_label: "2,456 Titles",
    color: "#10B981",
    bg_gradient: "linear-gradient(135deg, rgba(16,185,129,0.35) 0%, rgba(10,36,28,0.94) 100%)",
  },
  {
    key: "westbengal",
    name: "West Bengal & Kolkata",
    subtitle: "Tollywood, SVF & Hoichoi Hits",
    badge: "1,950+ Titles",
    count_label: "1,980 Titles",
    color: "#F59E0B",
    bg_gradient: "linear-gradient(135deg, rgba(245,158,11,0.35) 0%, rgba(45,28,10,0.94) 100%)",
  },
];

const LANGUAGES = [
  { key: "hindi", name: "Hindi (Bollywood)", flag: "🇮🇳", badge: "BOLLYWOOD", color: "#EAB308", subtitle: "Hindi Cinema & Web Series" },
  { key: "japanese", name: "Japanese (Anime)", flag: "🇯🇵", badge: "ANIME", color: "#EC4899", subtitle: "Anime Series & Films" },
  { key: "korean", name: "Korean (K-Drama)", flag: "🇰🇷", badge: "K-DRAMA", color: "#F43F5E", subtitle: "K-Drama Hits & Cinema" },
  { key: "english", name: "English (Hollywood)", flag: "🇺🇸", badge: "HOLLYWOOD", color: "#06B6D4", subtitle: "Global Blockbusters" },
  { key: "spanish", name: "Spanish (Español)", flag: "🇪🇸", badge: "ESPAÑOL", color: "#F59E0B", subtitle: "Spanish & Latin Cinema" },
  { key: "french", name: "French (Français)", flag: "🇫🇷", badge: "FRANÇAIS", color: "#3B82F6", subtitle: "French Cinema & Series" },
  { key: "tamil_telugu", name: "Tamil & Telugu", flag: "🇮🇳", badge: "SOUTH CINEMA", color: "#F97316", subtitle: "Tollywood & Kollywood" },
  { key: "bengali", name: "Bengali (বাংলা)", flag: "🇧🇩", badge: "বাংলা & BD", color: "#10B981", subtitle: "Bangladeshi, Chorki & Hoichoi" },
  { key: "german", name: "German (Deutsch)", flag: "🇩🇪", badge: "DEUTSCH", color: "#6366F1", subtitle: "Dark, 1899 & Cinema" },
  { key: "italian", name: "Italian (Italiano)", flag: "🇮🇹", badge: "ITALIANO", color: "#14B8A6", subtitle: "Cinema Italiano" },
  { key: "arabic", name: "Arabic (العربية)", flag: "🇸🇦", badge: "العربية", color: "#84CC16", subtitle: "Arab Cinema & Dramas" },
  { key: "turkish", name: "Turkish (Türkçe)", flag: "🇹🇷", badge: "TÜRKÇE", color: "#E11D48", subtitle: "Historical Epics & Dramas" },
  { key: "chinese", name: "Chinese (中文)", flag: "🇨🇳", badge: "C-DRAMA", color: "#D97706", subtitle: "C-Drama & Martial Arts" },
  { key: "russian", name: "Russian (Русский)", flag: "🇷🇺", badge: "РУССКИЙ", color: "#8B5CF6", subtitle: "Cinema & Sci-Fi" },
  { key: "tagalog", name: "Filipino (Tagalog)", flag: "🇵🇭", badge: "PINOY", color: "#EA580C", subtitle: "Vivamax & Pinoy Hits" },
  { key: "portuguese", name: "Portuguese", flag: "🇵🇹", badge: "PORTUGUÊS", color: "#059669", subtitle: "Brazilian & Portuguese" },
];

const LANGUAGE_SEEDS = {
  hindi: [
    "Mirzapur", "Jawan", "Pathaan", "3 Idiots", "Dangal", "Stree 2", "Animal", "Sacred Games",
    "Brahmastra", "Sholay", "Kabir Singh", "PK", "Bajrangi Bhaijaan", "Gangs of Wasseypur",
    "Panchayat", "Farzi", "The Family Man", "Lagaan", "Taare Zameen Par", "Chhichhore"
  ],
  japanese: [
    "Demon Slayer: Kimetsu no Yaiba", "Attack on Titan", "Jujutsu Kaisen", "One Piece",
    "Spirited Away", "Death Note", "Naruto Shippuden", "Bleach", "Your Name", "Chainsaw Man",
    "Solo Leveling", "Tokyo Ghoul", "Hunter x Hunter", "My Hero Academia", "Princess Mononoke",
    "Fullmetal Alchemist: Brotherhood", "Suzume", "Dragon Ball Z"
  ],
  korean: [
    "Squid Game", "All of Us Are Dead", "Crash Landing on You", "The Glory", "Parasite",
    "Train to Busan", "Sweet Home", "Vincenzo", "Business Proposal", "Guardian: The Lonely and Great God",
    "Happiness", "Extraordinary Attorney Woo", "Kingdom", "Queen of Tears", "Descendants of the Sun",
    "Itaewon Class", "Signal", "My Demon", "Hellbound"
  ],
  spanish: [
    "Money Heist", "Berlin", "Elite", "Society of the Snow", "Pan's Labyrinth", "The Platform",
    "Narcos", "Wild Tales", "Roma", "Cable Girls", "Vis a Vis", "Through My Window",
    "The Invisible Guest", "The Secret in Their Eyes", "Amores Perros"
  ],
  french: [
    "Lupin", "Anatomy of a Fall", "Amelie", "La Haine", "Portrait of a Lady on Fire",
    "The Intouchables", "Call My Agent!", "Athena", "Black Spot", "La Mante", "Oxygen",
    "A Prophet", "Blue Is the Warmest Color", "The Artist", "Les Miserables"
  ],
  tamil_telugu: [
    "RRR", "Baahubali: The Beginning", "Baahubali 2: The Conclusion", "Pushpa: The Rise",
    "Pushpa 2: The Rule", "K.G.F: Chapter 2", "Kantara", "Leo", "Jailer", "Salaar",
    "Devara: Part 1", "Kalki 2898 AD", "Vikram", "Ponniyin Selvan", "Master", "The Greatest of All Time"
  ],
  bengali: [
    "Toofan", "Hawa", "Priyotoma", "Surongo", "Taandob", "Utshob", "Poran",
    "Bohurupi", "Khadaan", "Tekka", "Dawshom Awbotaar", "Pradhan", "Projapoti",
    "Tonic", "Belaseshe", "Baishe Srabon", "Vinci Da", "Haami", "Posto",
    "Pather Panchali", "Sonar Kella", "Mohanagar", "Karagar", "Taqdeer",
    "Kaiser", "Syndicate", "Eken Babu", "Mandaar", "Gora", "Indubala Bhaater Hotel"
  ],
  german: [
    "Dark", "1899", "All Quiet on the Western Front", "Babylon Berlin", "The Lives of Others",
    "Run Lola Run", "Biohackers", "Kleo", "How to Sell Drugs Online (Fast)", "Dogs of Berlin",
    "Blood & Gold", "Das Boot", "Good Bye Lenin!", "The Empress"
  ],
  italian: [
    "Cinema Paradiso", "Life is Beautiful", "Suburra: Blood on Rome", "Gomorrah",
    "The Great Beauty", "The Hand of God", "The Leopard", "Devils", "My Brilliant Friend",
    "Baby", "The Two Popes", "The Eight Mountains", "Rose Island"
  ],
  arabic: [
    "AlRawabi School for Girls", "Fauda", "Capernaum", "The Message", "Paranormal",
    "Six Windows in the Desert", "Finding Ola", "The Exchange", "Crashing Eid", "The Platform",
    "Rattle the Cage", "Omar"
  ],
  turkish: [
    "Resurrection: Ertugrul", "Kurulus: Osman", "Miracle in Cell No. 7", "The Protector",
    "The Club", "Shahmaran", "Winter Sleep", "The Gift", "Midnight at the Pera Palace",
    "As the Crow Flies", "Another Self", "Thank You, Next"
  ],
  chinese: [
    "The Untamed", "Word of Honor", "Crouching Tiger, Hidden Dragon", "Farewell My Concubine",
    "Hero", "Ip Man", "The Wandering Earth", "Hidden Love", "Love Between Fairy and Devil",
    "Till the End of the Moon", "House of Flying Daggers", "Kung Fu Hustle"
  ],
  russian: [
    "Major Grom: Plague Doctor", "To the Lake", "Leviathan", "Loveless", "Stalker",
    "Solaris", "Better Than Us", "Hardcore Henry", "Silver Spoon", "Sputnik",
    "The Silver Skates", "T-34"
  ],
  tagalog: [
    "Scorpio Nights", "Silip", "Virgin Forest", "Island of Desire", "Selina's Gold",
    "Relyevo", "Pabuya", "Balahibong Pusa", "Bata, Bata... Pa'no Ka Ginawa?", "Metro Manila",
    "Birdshot", "Goyo: The Boy General", "Heneral Luna"
  ],
  portuguese: [
    "City of God", "Elite Squad", "Invisible City", "3%", "Sintonia",
    "Bacurau", "Central Station", "Brotherhood", "Good Morning, Verônica", "Aquarius",
    "The Mechanism", "Glória"
  ],
  english: [
    "Avatar", "Avengers: Endgame", "Oppenheimer", "Interstellar", "The Dark Knight",
    "Inception", "Titanic", "Gladiator", "The Matrix", "Top Gun: Maverick",
    "Dune: Part Two", "Stranger Things", "Breaking Bad", "Game of Thrones", "Succession"
  ]
};

const USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)";

function cleanTitle(title) {
  if (!title) return "";
  return title
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\[.*?\]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getCanonical(title) {
  if (!title) return "";
  return title
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\[.*?\]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/\bS\d+(-S\d+)?\b/gi, "")
    .replace(/\bSeason\s*\d+\b/gi, "")
    .replace(/\b(Hindi|English|Tamil|Telugu|Kannada|Malayalam|Bengali|Dubbed|Multi|Dual\s*Audio)\b/gi, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function extractYear(rawDate) {
  if (!rawDate) return "2026";
  const raw = String(rawDate).trim();
  if (raw.length === 10 && /^\d+$/.test(raw)) {
    const ts = parseInt(raw, 10);
    return String(new Date(ts * 1000).getFullYear());
  }
  const m = raw.match(/\b(19\d{2}|20\d{2})\b/);
  if (m) return m[1];
  return raw.length >= 4 ? raw.slice(0, 4) : "2026";
}

function buildDefaultSeasons(seasonCount = 1, epPerSeason = 10) {
  const seasons = [];
  for (let s = 1; s <= seasonCount; s++) {
    const episodes = [];
    for (let ep = 1; ep <= epPerSeason; ep++) {
      episodes.push({
        season: s,
        number: ep,
        episode_number: ep,
        title: `Episode ${ep}`,
        duration: "45 min",
      });
    }
    seasons.push({ number: s, season_number: s, episodes });
  }
  return seasons;
}

function formatAccurateDuration(rawDuration, isSeries = false, fallbackMins = null) {
  if (rawDuration !== null && rawDuration !== undefined && rawDuration !== "") {
    const s = String(rawDuration).trim();
    const m = s.match(/^(\d+)\s*(?:min|m|s|sec)?$/i);
    if (m) {
      const num = parseInt(m[1], 10);
      const mins = num > 360 ? Math.round(num / 60) : num;
      if (mins > 0) {
        if (isSeries && mins <= 65) {
          return `${mins} min/ep`;
        }
        const hrs = Math.floor(mins / 60);
        const rem = mins % 60;
        if (hrs > 0) {
          return rem > 0 ? `${hrs}h ${rem}m (${mins} min)` : `${hrs}h (${mins} min)`;
        }
        return `${mins} min`;
      }
    }
    if (s.includes("h") || s.includes("min")) {
      return s;
    }
  }

  if (fallbackMins && fallbackMins > 0) {
    const hrs = Math.floor(fallbackMins / 60);
    const rem = fallbackMins % 60;
    return hrs > 0 ? `${hrs}h ${rem}m (${fallbackMins} min)` : `${fallbackMins} min`;
  }

  return isSeries ? "45 min/ep" : "2h 05m (125 min)";
}

function isEpisodeReleased(airDateOrStamp, titleStr) {
  const cleanTitle = String(titleStr || "").trim();
  if (/^(?:tbd|tba|to be (?:announced|determined))$/i.test(cleanTitle)) {
    return false;
  }
  const raw = String(airDateOrStamp || "").trim();
  if (!raw) return false;
  if (/T\d{2}:\d{2}/.test(raw)) {
    const ms = Date.parse(raw);
    if (Number.isFinite(ms)) return ms <= Date.now();
  }
  const ymd = raw.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    const today = new Date().toISOString().slice(0, 10);
    return ymd <= today;
  }
  return false;
}

async function fetchTvMazeSeasons(imdbId) {
  if (!imdbId || !imdbId.startsWith("tt")) return null;
  try {
    const showRes = await fetch(`https://api.tvmaze.com/lookup/shows?imdb=${encodeURIComponent(imdbId)}`, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(2500),
    });
    if (!showRes.ok) return null;
    const show = await showRes.json();
    if (!show || !show.id) return null;

    const epRes = await fetch(`https://api.tvmaze.com/shows/${show.id}/episodes`, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(2500),
    });
    if (!epRes.ok) return null;
    const rawEps = await epRes.json();
    if (!Array.isArray(rawEps) || rawEps.length === 0) return null;

    const bySeason = new Map();
    for (const ep of rawEps) {
      if (!ep || typeof ep.season !== "number" || ep.season <= 0) continue;
      if (!isEpisodeReleased(ep.airstamp || ep.airdate, ep.name)) continue;
      const sNum = ep.season;
      const epNum = (typeof ep.number === "number" && ep.number > 0) ? ep.number : ((bySeason.get(sNum)?.length || 0) + 1);
      if (!bySeason.has(sNum)) bySeason.set(sNum, []);
      bySeason.get(sNum).push({
        season: sNum,
        number: epNum,
        episode_number: epNum,
        title: ep.name || `Episode ${epNum}`,
        air_date: ep.airdate ? String(ep.airdate).slice(0, 10) : null,
        overview: ep.summary ? ep.summary.replace(/<[^>]+>/g, "").trim() : null,
        duration: ep.runtime ? `${ep.runtime} min` : "45 min",
        poster_url: ep.image?.medium || ep.image?.original || null,
      });
    }

    const seasons = Array.from(bySeason.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([sNum, episodes]) => ({
        number: sNum,
        season_number: sNum,
        episodes,
      }));

    return { seasons, show, totalRawCount: rawEps.length };
  } catch {
    return null;
  }
}

function mapItem(item) {
  if (!item || !item.id) return null;
  const idStr = String(item.id);
  const rawTitle = (item.title || "Untitled").trim();
  const title = cleanTitle(rawTitle);
  const isTitleSeries = /\bS\d+(-S\d+)?\b/i.test(rawTitle) || /\bSeason\s*\d+\b/i.test(rawTitle);
  const mediaType = (item.media_type === "tv" || item.media_type === "series" || item.type === "TV series" || item.type === "tv" || isTitleSeries) ? "series" : "movie";

  const year = extractYear(item.release_date);

  let posterUrl = item.backdrop_path || item.poster_path || item.cover || null;
  if (posterUrl && !posterUrl.startsWith("http")) {
    posterUrl = "https://image.tmdb.org/t/p/w500" + posterUrl;
  }

  return {
    id: { provider: "moviebox", value: idStr },
    title,
    media_type: mediaType,
    year,
    poster_url: posterUrl,
    season_count: null,
  };
}

const imdbResolveCache = new Map();

async function resolveImdbId(title, yearHint, preferSeries = false) {
  if (!title) return null;
  const cacheKey = `${title}:${yearHint || ""}:${preferSeries}`;
  if (imdbResolveCache.has(cacheKey)) {
    return imdbResolveCache.get(cacheKey);
  }
  const clean = title
    .replace(/\[.*?\]|\(.*?\)|\bSeason\s*\d+(?:\s*-\s*\d+)?|\bS\d+(?:-S?\d+)?\b/gi, "")
    .trim();
  const cleanNorm = clean.toLowerCase().replace(/[^a-z0-9]/g, "");
  const term = clean.toLowerCase().replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
  if (!term) return null;

  try {
    const firstChar = term[0] || "a";
    const url = `https://v3.sg.media-imdb.com/suggestion/${firstChar}/${term}.json`;
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const json = await res.json();
    const list = (json.d || []).filter(x => x && typeof x.id === "string" && x.id.startsWith("tt"));
    if (list.length === 0) return null;

    const yearNum = yearHint ? parseInt(yearHint, 10) : 0;
    const currentYear = new Date().getFullYear();

    let bestId = list[0].id;
    let bestScore = -1e9;

    for (const item of list) {
      let score = 0;
      const qid = item.qid || "";
      const isTv = qid === "tvSeries" || qid === "tvMiniSeries";
      const isMov = qid === "movie" || qid === "tvMovie";

      if (preferSeries ? isTv : isMov) score += 100;
      else if (preferSeries ? isMov : isTv) score -= 40;

      const itemNorm = (item.l || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (itemNorm === cleanNorm) score += 80;
      else if (itemNorm.includes(cleanNorm) || cleanNorm.includes(itemNorm)) score += 20;

      const iy = parseInt(item.y || 0, 10);
      if (iy > currentYear) {
        score -= 150;
      } else if (yearNum > 0 && iy > 0) {
        if (iy === yearNum) {
          score += 60;
        } else if (!preferSeries) {
          score += Math.abs(iy - yearNum) <= 1 ? 45 : -Math.min(30, Math.abs(iy - yearNum));
        } else if (iy <= yearNum) {
          score += Math.max(10, 40 - Math.min(30, yearNum - iy));
        } else {
          score -= 50;
        }
      }

      const rk = parseInt(item.rank || 0, 10);
      if (rk > 0) score += Math.max(0, 20 - Math.log10(rk) * 4);

      if (score > bestScore) {
        bestScore = score;
        bestId = item.id;
      }
    }
    imdbResolveCache.set(cacheKey, bestId);
    return bestId;
  } catch {
    return null;
  }
}

async function resolveCinemetaMeta(imdbId, preferSeries = false) {
  if (!imdbId || !imdbId.startsWith("tt")) return null;
  const order = preferSeries ? ["series", "movie"] : ["movie", "series"];
  let fallback = null;
  for (const kind of order) {
    try {
      const res = await fetch(`https://v3-cinemeta.strem.io/meta/${kind}/${imdbId}.json`, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(2200),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const meta = json?.meta;
      if (!meta) continue;
      const tmdbId = meta.moviedb_id ? String(meta.moviedb_id) : null;
      const videos = Array.isArray(meta.videos) ? meta.videos : [];
      const parsed = {
        tmdbId,
        isSeries: meta.type === "series" || videos.length > 0,
        videos,
        name: meta.name || null,
        runtime: meta.runtime || null,
        description: meta.description || null,
        imdbRating: meta.imdbRating || null,
        genres: Array.isArray(meta.genres) ? meta.genres : [],
        director: Array.isArray(meta.director) ? meta.director.join(", ") : (meta.director || null),
        cast: Array.isArray(meta.cast) ? meta.cast.slice(0, 5).join(", ") : null,
      };
      if (tmdbId || videos.length > 0) {
        return parsed;
      }
      if (!fallback) fallback = parsed;
    } catch {}
  }
  return fallback;
}

function buildSeasonsFromVideos(videos) {
  if (!Array.isArray(videos) || videos.length === 0) return [];
  const bySeason = new Map();
  for (const v of videos) {
    const sNum = parseInt(v?.season || 0, 10);
    const eNum = parseInt(v?.episode || v?.number || 0, 10);
    if (sNum <= 0 || eNum <= 0) continue;
    const epTitle = v.title || v.name || `Episode ${eNum}`;
    if (!isEpisodeReleased(v.released, epTitle)) continue;
    if (!bySeason.has(sNum)) bySeason.set(sNum, []);
    bySeason.get(sNum).push({
      id: `${sNum}-${eNum}`,
      number: eNum,
      episode_number: eNum,
      title: epTitle,
      air_date: v.released ? String(v.released).slice(0, 10) : null,
      duration: v.runtime ? `${v.runtime} min` : "45-55 min",
    });
  }
  return Array.from(bySeason.keys())
    .sort((a, b) => a - b)
    .map(sNum => ({
      number: sNum,
      season_number: sNum,
      episodes: bySeason.get(sNum).sort((a, b) => a.number - b.number),
    }));
}

let vixsrcCatalogCache = { movies: null, tv: null, ts: 0 };
const VIXSRC_CATALOG_TTL = 6 * 3600000; // 6 hours

const PROBE_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function getVixSrcCatalogSets() {
  if (
    vixsrcCatalogCache.movies &&
    vixsrcCatalogCache.tv &&
    Date.now() - vixsrcCatalogCache.ts < VIXSRC_CATALOG_TTL
  ) {
    return vixsrcCatalogCache;
  }
  try {
    const [mRes, tvRes] = await Promise.all([
      fetch("https://vixsrc.to/api/list/movie", {
        headers: { "User-Agent": PROBE_UA },
        signal: AbortSignal.timeout(5500),
      }),
      fetch("https://vixsrc.to/api/list/tv", {
        headers: { "User-Agent": PROBE_UA },
        signal: AbortSignal.timeout(5500),
      }),
    ]);
    const movies = mRes.ok ? new Set((await mRes.json()).map((x) => String(x?.tmdb_id || "")).filter(Boolean)) : (vixsrcCatalogCache.movies || new Set());
    const tv = tvRes.ok ? new Set((await tvRes.json()).map((x) => String(x?.tmdb_id || "")).filter(Boolean)) : (vixsrcCatalogCache.tv || new Set());
    vixsrcCatalogCache = { movies, tv, ts: Date.now() };
  } catch {
    // Keep prior cache or empty set on transient failure
  }
  return vixsrcCatalogCache;
}

function buildEmbedUrls({ imdbId, tmdbId, title, id, isSeries, season, episode }) {
  const s = season > 0 ? season : 1;
  const ep = episode > 0 ? episode : 1;
  const embedUrls = [];
  const vidTargetId = tmdbId || imdbId;
  const cleanVidId = tmdbId || imdbId;

  // 1. VixSrc Cloud (FHD) - Exact catalog verification supported (frame-friendly HLS)
  if (tmdbId) {
    embedUrls.push({
      key: "vixsrc",
      name: "VixSrc Cloud (FHD)",
      priority: 1,
      quality: "1080p",
      url: isSeries
        ? `https://vixsrc.to/tv/${tmdbId}/${s}/${ep}`
        : `https://vixsrc.to/movie/${tmdbId}`,
    });
  }

  // 2. VidZee (Fast HD) - Verified per-title via core.vidzee.wtf (Strong Hindi/Indian coverage)
  if (tmdbId) {
    embedUrls.push({
      key: "vidzee",
      name: "VidZee (Fast HD)",
      priority: 1,
      quality: "1080p",
      url: isSeries
        ? `https://player.vidzee.wtf/embed/tv/${tmdbId}/${s}/${ep}`
        : `https://player.vidzee.wtf/embed/movie/${tmdbId}`,
    });
  }

  // 3. AnyEmbed (Multi-HD) - High-coverage mirror (Castle/Gojara/VidRock) for Bollywood, Indian Series & Hollywood
  if (tmdbId) {
    embedUrls.push({
      key: "anyembed",
      name: "AnyEmbed (Multi-HD)",
      priority: 2,
      quality: "1080p",
      url: isSeries
        ? `https://anyembed.xyz/embed/tmdb-tv-${tmdbId}-${s}-${ep}`
        : `https://anyembed.xyz/embed/tmdb-movie-${tmdbId}`,
    });
  }

  // 4. PrimeSrc (Multi-HD) - Verified per-title via primesrc.me/api/v1/s (Strong Bollywood/Hindi/WebSeries)
  if (tmdbId || imdbId) {
    const psUrl = isSeries
      ? (tmdbId
          ? `https://primesrc.me/embed/tv?tmdb=${tmdbId}&season=${s}&episode=${ep}`
          : `https://primesrc.me/embed/tv?imdb=${imdbId}&season=${s}&episode=${ep}`)
      : (tmdbId
          ? `https://primesrc.me/embed/movie?tmdb=${tmdbId}`
          : `https://primesrc.me/embed/movie?imdb=${imdbId}`);
    embedUrls.push({
      key: "primesrc",
      name: "PrimeSrc (Multi-HD)",
      priority: 2,
      quality: "1080p",
      url: psUrl,
    });
  }

  // 4. VidSrc Me (Mirror) - Verified via data.vidsrc.sh with TMDB + IMDb fallback
  if (tmdbId || imdbId) {
    const meParam = tmdbId ? `tmdb=${tmdbId}` : `imdb=${imdbId}`;
    embedUrls.push({
      key: "vidsrc_me",
      name: "VidSrc Me (Mirror)",
      priority: 4,
      quality: "1080p",
      url: isSeries
        ? `https://vidsrc.me/embed/tv?${meParam}&season=${s}&episode=${ep}`
        : `https://vidsrc.me/embed/movie?${meParam}`,
    });
  }

  // 4. VidRock (4K Stream) - Verified per-title via vidrock.net/api
  if (tmdbId) {
    embedUrls.push({
      key: "vidrock",
      name: "VidRock (4K Stream)",
      priority: 4,
      quality: "4K",
      url: isSeries
        ? `https://vidrock.net/tv/${tmdbId}/${s}/${ep}`
        : `https://vidrock.net/movie/${tmdbId}`,
    });
  }

  // 5. VidLink Cloud (4K Ultra HD) - Verified zero-sandbox playback
  if (vidTargetId) {
    embedUrls.push({
      key: "vidlink",
      name: "VidLink Cloud (4K)",
      priority: 2,
      quality: "4K",
      url: isSeries
        ? `https://vidlink.pro/tv/${vidTargetId}/${s}/${ep}?primaryColor=e50914&nextbutton=true&autoplay=true`
        : `https://vidlink.pro/movie/${vidTargetId}?primaryColor=e50914&autoplay=true`,
    });
  }

  // 6. VidNest Cloud (4K Multi-Server) - Multi-region & Indian/Bangla mirror
  if (tmdbId) {
    embedUrls.push({
      key: "vidnest",
      name: "VidNest Cloud (4K)",
      priority: 3,
      quality: "4K",
      url: isSeries
        ? `https://vidnest.fun/tv/${tmdbId}/${s}/${ep}`
        : `https://vidnest.fun/movie/${tmdbId}`,
    });
  }

  // 5. 2Embed (Multi-HD) - Verifies title & HD servers
  if (vidTargetId) {
    embedUrls.push({
      key: "twoembed",
      name: "2Embed (Multi-HD)",
      priority: 5,
      quality: "HD",
      url: isSeries
        ? `https://www.2embed.cc/embedtv/${vidTargetId}&s=${s}&e=${ep}`
        : `https://www.2embed.cc/embed/${vidTargetId}`,
    });
  }

  // 6. NontonGo (Multi-Server) - Verifies watch source tokens & Asian/Bangla titles
  if (vidTargetId) {
    embedUrls.push({
      key: "nontongo",
      name: "NontonGo (Multi-Server)",
      priority: 6,
      quality: "HD",
      url: isSeries
        ? `https://www.nontongo.win/embed/tv/${vidTargetId}/${s}/${ep}`
        : `https://www.nontongo.win/embed/movie/${vidTargetId}`,
    });
  }

  // 7. MultiEmbed (Direct HD)
  if (vidTargetId) {
    embedUrls.push({
      key: "multiembed",
      name: "MultiEmbed (HD)",
      priority: 6,
      quality: "HD",
      url: isSeries
        ? `https://multiembed.mov/?video_id=${vidTargetId}${tmdbId ? "&tmdb=1" : ""}&s=${s}&e=${ep}`
        : `https://multiembed.mov/?video_id=${vidTargetId}${tmdbId ? "&tmdb=1" : ""}`,
    });
  }

  // 8. VidSrc Cloud (.su HD)
  if (vidTargetId) {
    embedUrls.push({
      key: "vidsrc_su",
      name: "VidSrc Cloud (HD)",
      priority: 8,
      quality: "1080p",
      url: isSeries
        ? `https://vidsrc.su/embed/tv/${vidTargetId}/${s}/${ep}`
        : `https://vidsrc.su/embed/movie/${vidTargetId}`,
    });
  }

  // 9. VidSrc Pro (.pm HD)
  if (vidTargetId) {
    embedUrls.push({
      key: "vidsrc_pm",
      name: "VidSrc Pro (HD)",
      priority: 8,
      quality: "1080p",
      url: isSeries
        ? `https://vidsrc.pm/embed/tv/${vidTargetId}/${s}/${ep}`
        : `https://vidsrc.pm/embed/movie/${vidTargetId}`,
    });
  }

  return embedUrls;
}

const HARD_ERROR_RE = /<title[^>]*>\s*(?:404|media not found|not found|error|page not found|just a moment|attention required|502|503)/i;
const CF_BLOCK_RE = /just a moment\.\.\.|cf-browser-verification|cf-chl-bypass|checking your browser before accessing/i;
const BODY_MISSING_RE = /media not found|video not found|movie not found|episode not found|this video is unavailable|file was deleted|does not exist/i;

function isIframeAllowedByHeaders(headers) {
  if (!headers) return true;
  const csp = (headers.get("content-security-policy") || "").toLowerCase();
  const faMatch = csp.match(/frame-ancestors\s+([^;]+)/);
  if (faMatch && faMatch[1]) {
    const val = faMatch[1].trim();
    if (val.includes("'none'") || (val.includes("'self'") && !val.includes("*"))) {
      return false;
    }
  }
  const xfo = (headers.get("x-frame-options") || "").toLowerCase().trim();
  if (xfo === "deny") return false;
  if (xfo === "sameorigin" && !(faMatch && faMatch[1] && faMatch[1].includes("*"))) {
    return false;
  }
  return true;
}

async function probeSingleEmbedServer(server, { tmdbId, imdbId, isSeries, isUnreleased, season, episode }) {
  const started = Date.now();
  const s = season > 0 ? season : 1;
  const ep = episode > 0 ? episode : 1;
  try {
    if (server.key === "vixsrc") {
      if (!tmdbId) return null;
      const cat = await getVixSrcCatalogSets();
      const set = isSeries ? cat.tv : cat.movies;
      if (!set || set.size === 0) return null;
      if (!set.has(String(tmdbId))) return null;
      return {
        name: server.name,
        url: server.url,
        quality: "FHD",
        priority: 2,
        verifiedExact: true,
        badge: "Verified",
        ping_ms: Math.max(12, Date.now() - started),
      };
    }

    if (server.key === "vidzee") {
      if (!tmdbId || isUnreleased) return null;
      const vzHeaders = {
        "User-Agent": PROBE_UA,
        Origin: "https://player.vidzee.wtf",
        Referer: "https://player.vidzee.wtf/",
      };
      const streamPath = isSeries
        ? `https://core.vidzee.wtf/streams/tv/${tmdbId}/${s}/${ep}?s=dcloud&e=1`
        : `https://core.vidzee.wtf/streams/movie/${tmdbId}?s=dcloud&e=1`;
      const langPath = isSeries
        ? `https://core.vidzee.wtf/streams/languages/tv/${tmdbId}/${s}/${ep}`
        : `https://core.vidzee.wtf/streams/languages/movie/${tmdbId}`;
      const [streamRes, langRes] = await Promise.all([
        fetch(streamPath, { headers: vzHeaders, signal: AbortSignal.timeout(3000) }).catch(() => null),
        fetch(langPath, { headers: vzHeaders, signal: AbortSignal.timeout(2200) }).catch(() => null),
      ]);
      const streamData = streamRes && streamRes.ok ? await streamRes.json().catch(() => null) : null;
      const hasPlayableStream = Boolean(
        streamData && (
          (typeof streamData.c === "string" && streamData.c.length > 10)
          || (Array.isArray(streamData.url) && streamData.url.length > 0)
          || (typeof streamData.url === "string" && streamData.url.length > 10)
        )
      );
      if (!hasPlayableStream) return null;
      const langData = langRes && langRes.ok ? await langRes.json().catch(() => null) : null;
      const langs = Array.isArray(langData?.languages) ? langData.languages.filter(Boolean) : [];
      return {
        name: server.name,
        url: server.url,
        quality: "1080p",
        priority: 1,
        verifiedExact: true,
        badge: langs.length > 1
          ? `Verified (${langs.slice(0, 2).join("/")})`
          : (langs.length === 1 ? `Verified (${langs[0]})` : "Verified (HD)"),
        ping_ms: Math.max(15, Date.now() - started),
      };
    }

    if (server.key === "anyembed") {
      if (!tmdbId || isUnreleased) return null;
      const aeHeaders = {
        "User-Agent": PROBE_UA,
        Origin: "https://anyembed.xyz",
        Referer: "https://anyembed.xyz/",
      };
      const fetchAeKnown = async (mediaKey) => {
        const r = await fetch(`https://api.anyembed.xyz/api/known-server?media_id=${encodeURIComponent(mediaKey)}`, {
          headers: aeHeaders,
          signal: AbortSignal.timeout(2200),
        }).catch(() => null);
        if (!r || !r.ok) return null;
        const j = await r.json().catch(() => null);
        return j && typeof j.provider === "string" && j.provider.trim() ? j.provider.trim() : null;
      };
      const exactKey = isSeries ? `${tmdbId}_${s}_${ep}` : String(tmdbId);
      let providerName = await fetchAeKnown(exactKey);
      if (!providerName && isSeries && (s > 1 || ep > 1)) {
        const fallbackKeys = s > 1 ? [`${tmdbId}_${s}_1`, `${tmdbId}_1_1`] : [`${tmdbId}_1_1`];
        const hits = await Promise.all(fallbackKeys.map((k) => fetchAeKnown(k)));
        providerName = hits.find(Boolean) || null;
      }
      if (providerName) {
        const cap = providerName.charAt(0).toUpperCase() + providerName.slice(1);
        return {
          name: server.name,
          url: server.url,
          quality: "1080p",
          priority: 2,
          verifiedExact: true,
          badge: `Verified (${cap})`,
          ping_ms: Math.max(15, Date.now() - started),
        };
      }
      if (!isSeries) {
        return {
          name: server.name,
          url: server.url,
          quality: "1080p",
          priority: 3,
          verifiedExact: false,
          badge: "Live",
          ping_ms: Math.max(20, Date.now() - started),
        };
      }
      return null;
    }

    if (server.key === "primesrc") {
      if ((!tmdbId && !imdbId) || isUnreleased) return null;
      const idParam = tmdbId ? `tmdb=${tmdbId}` : `imdb=${imdbId}`;
      const apiUrl = isSeries
        ? `https://primesrc.me/api/v1/s?${idParam}&type=tv&season=${s}&episode=${ep}`
        : `https://primesrc.me/api/v1/s?${idParam}&type=movie`;
      const psRes = await fetch(apiUrl, {
        headers: {
          "User-Agent": PROBE_UA,
          Origin: "https://primesrc.me",
          Referer: "https://primesrc.me/",
        },
        signal: AbortSignal.timeout(2800),
      });
      if (!psRes.ok) return null;
      const psData = await psRes.json().catch(() => null);
      const servers = Array.isArray(psData?.servers) ? psData.servers : [];
      if (servers.length === 0) return null;
      return {
        name: server.name,
        url: server.url,
        quality: "1080p",
        priority: 2,
        verifiedExact: true,
        badge: `Verified (${servers.length} Hosts)`,
        ping_ms: Math.max(15, Date.now() - started),
      };
    }

    if (server.key === "vidsrc_me") {
      if (!tmdbId && !imdbId) return null;
      const tryVidSrcApi = async (paramStr) => {
        try {
          const apiUrl = isSeries
            ? `https://data.vidsrc.sh/api.php?type=tv&${paramStr}&season=${s}&episode=${ep}`
            : `https://data.vidsrc.sh/api.php?type=movie&${paramStr}`;
          const r = await fetch(apiUrl, {
            headers: { "User-Agent": PROBE_UA, Referer: "https://vidsrc.sh/" },
            signal: AbortSignal.timeout(2400),
          });
          if (!r.ok) return "blocked";
          const j = await r.json().catch(() => null);
          if (!j) return "blocked";
          const code = String(j.status_code || "");
          if (code === "200" && Boolean(j.data)) return "found";
          if (code === "404") return "missing";
          return "blocked";
        } catch {
          return "blocked";
        }
      };

      let matchedUrl = null;
      let hadBlocked = false;
      if (tmdbId) {
        const st = await tryVidSrcApi(`tmdb=${tmdbId}`);
        if (st === "found") {
          matchedUrl = isSeries
            ? `https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${s}&episode=${ep}`
            : `https://vidsrc.me/embed/movie?tmdb=${tmdbId}`;
        } else if (st === "blocked") {
          hadBlocked = true;
        }
      }
      if (!matchedUrl && imdbId) {
        const st = await tryVidSrcApi(`imdb=${imdbId}`);
        if (st === "found") {
          matchedUrl = isSeries
            ? `https://vidsrc.me/embed/tv?imdb=${imdbId}&season=${s}&episode=${ep}`
            : `https://vidsrc.me/embed/movie?imdb=${imdbId}`;
        } else if (st === "blocked") {
          hadBlocked = true;
        }
      }
      if (!matchedUrl) {
        if (!hadBlocked || isUnreleased) return null;
        const tmdbApiUrl = tmdbId
          ? (isSeries
              ? `https://data.vidsrc.sh/api.php?type=tv&tmdb=${tmdbId}&season=${s}&episode=${ep}`
              : `https://data.vidsrc.sh/api.php?type=movie&tmdb=${tmdbId}`)
          : null;
        const imdbApiUrl = imdbId
          ? (isSeries
              ? `https://data.vidsrc.sh/api.php?type=tv&imdb=${imdbId}&season=${s}&episode=${ep}`
              : `https://data.vidsrc.sh/api.php?type=movie&imdb=${imdbId}`)
          : null;
        const fallbackUrl = tmdbId
          ? (isSeries
              ? `https://vidsrc.me/embed/tv?tmdb=${tmdbId}&season=${s}&episode=${ep}`
              : `https://vidsrc.me/embed/movie?tmdb=${tmdbId}`)
          : (isSeries
              ? `https://vidsrc.me/embed/tv?imdb=${imdbId}&season=${s}&episode=${ep}`
              : `https://vidsrc.me/embed/movie?imdb=${imdbId}`);
        return {
          key: "vidsrc_me",
          name: server.name,
          url: fallbackUrl,
          tmdbApiUrl,
          imdbApiUrl,
          isSeries,
          tmdbId,
          imdbId,
          season: s,
          episode: ep,
          clientVerify: true,
          quality: "1080p",
          priority: 4,
          verifiedExact: false,
          badge: "Verify",
          ping_ms: Math.max(18, Date.now() - started),
        };
      }
      return {
        name: server.name,
        url: matchedUrl,
        quality: "1080p",
        priority: 4,
        verifiedExact: true,
        badge: "Verified",
        ping_ms: Math.max(18, Date.now() - started),
      };
    }

    if (server.key === "vidrock") {
      if (!tmdbId || isUnreleased) return null;
      const apiUrl = isSeries
        ? `https://vidrock.net/api/tv/${tmdbId}/${s}/${ep}`
        : `https://vidrock.net/api/movie/${tmdbId}`;
      return {
        key: "vidrock",
        name: server.name,
        url: server.url,
        apiUrl,
        clientVerify: true,
        quality: "4K",
        priority: 4,
        verifiedExact: false,
        badge: "Verify",
        ping_ms: 45,
      };
    }

    if (server.key === "multiembed") {
      const tryDirect = async (targetId, useTmdb) => {
        const directUrl = isSeries
          ? `https://multiembed.mov/directstream.php?video_id=${targetId}${useTmdb ? "&tmdb=1" : ""}&s=${s}&e=${ep}`
          : `https://multiembed.mov/directstream.php?video_id=${targetId}${useTmdb ? "&tmdb=1" : ""}`;
        const r = await fetch(directUrl, {
          method: "GET",
          redirect: "follow",
          headers: { "User-Agent": PROBE_UA, Referer: "https://multiembed.mov/" },
          signal: AbortSignal.timeout(2600),
        });
        if (!r.ok || r.status >= 400 || !isIframeAllowedByHeaders(r.headers)) return null;
        const txt = await r.text().catch(() => "");
        if (!txt || txt.length < 700 || HARD_ERROR_RE.test(txt) || BODY_MISSING_RE.test(txt.slice(0, 3000))) return null;
        return directUrl;
      };
      let okUrl = null;
      if (tmdbId) okUrl = await tryDirect(tmdbId, true);
      if (!okUrl && imdbId) okUrl = await tryDirect(imdbId, false);
      if (!okUrl || isUnreleased) return null;
      return {
        name: server.name,
        url: okUrl,
        quality: "HD",
        priority: 6,
        verifiedExact: true,
        badge: "Verified",
        ping_ms: Math.max(25, Date.now() - started),
      };
    }

    const res = await fetch(server.url, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": PROBE_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        Referer: "https://www.google.com/",
      },
      signal: AbortSignal.timeout(3000),
    });
    const pingMs = Math.max(12, Date.now() - started);
    if (!res.ok || res.status >= 400) return null;
    if (!isIframeAllowedByHeaders(res.headers)) return null;

    const text = await res.text();
    if (!text || text.length < 700) return null;
    if (HARD_ERROR_RE.test(text) || CF_BLOCK_RE.test(text)) return null;

    const titleMatch = text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

    if (server.key === "vidnest") {
      if (!tmdbId || isUnreleased) return null;
      if (!text.toLowerCase().includes("vidnest") || text.length < 10000) return null;
      return {
        name: server.name,
        url: server.url,
        quality: "4K",
        priority: 6,
        verifiedExact: false,
        badge: "Live",
        ping_ms: pingMs,
      };
    }

    if (server.key === "twoembed") {
      if (!pageTitle || /^2embed\.cc\s*-\s*player$/i.test(pageTitle)) return null;
      const goCount = (text.match(/\bgo\(['"]/g) || []).length;
      if (goCount === 0) return null;
      const hasHd = /Servers\s+HD/i.test(text);
      if (isUnreleased && !hasHd) return null;
      return {
        name: hasHd ? "2Embed (Multi-HD)" : "2Embed (CAM/Mirror)",
        url: server.url,
        quality: hasHd ? "HD" : "CAM",
        priority: hasHd ? 6 : 9,
        verifiedExact: hasHd,
        badge: hasHd ? "Verified" : "Live",
        ping_ms: pingMs,
      };
    }

    if (server.key === "nontongo") {
      const watchMatch = text.match(/https:\/\/nontongo\.win\/watch\/[^"'\s<>]+/i);
      if (!watchMatch || !pageTitle) return null;
      if (isUnreleased) return null;
      // Reject titles whose watch page only embeds a YouTube trailer placeholder
      try {
        const wRes = await fetch(watchMatch[0], {
          headers: { "User-Agent": PROBE_UA, Referer: server.url },
          signal: AbortSignal.timeout(2600),
        });
        const wTxt = wRes.ok ? await wRes.text() : "";
        if (!wTxt || /youtube\.com\/embed\//i.test(wTxt)) return null;
      } catch {
        return null;
      }
      return {
        name: server.name,
        url: server.url,
        quality: "HD",
        priority: 7,
        verifiedExact: true,
        badge: "Verified",
        ping_ms: pingMs,
      };
    }

    if (server.key === "vidlink") {
      if (isUnreleased) return null;
      const hasTmdbArt = text.includes("image.tmdb.org") || text.includes("vidlink.pro");
      if (!hasTmdbArt || text.length < 12000) return null;
      const hasFullMetadata = text.length > 35000;
      return {
        name: server.name,
        url: server.url,
        quality: "4K",
        priority: hasFullMetadata ? 2 : 5,
        verifiedExact: hasFullMetadata,
        badge: hasFullMetadata ? "Verified" : "Live",
        ping_ms: pingMs,
      };
    }

    // Standard SPA / Embed Hosts (VidSrc.su, VidSrc.pm)
    if (isUnreleased) return null;
    if (BODY_MISSING_RE.test(text.replace(/<script[\s\S]*?<\/script>/gi, "").slice(0, 4000))) {
      return null;
    }
    return {
      name: server.name,
      url: server.url,
      quality: server.quality || "HD",
      priority: server.priority || 8,
      verifiedExact: false,
      badge: "Live",
      ping_ms: pingMs,
    };
  } catch {
    return null;
  }
}

const BENGALI_JUNK_RE = /\b(explain(?:ed|ation)?|recap|summary|review|reaction|roast|trailer|teaser|promo|making|bts|behind the scenes|interview|audio song|jukebox|lyrical|status|shorts?|mashup|cover|troll|spoiler|birthday|gameplay|pakistani|ary digital|hum tv|geo tv|urdu|facts?|dubbed|hindi action|south indian)\b|ডাবড|অডিও গল্প|রিভিউ|ট্রেইলার|সিনেমাটিক|এক্সপ্লেইন/i;
const BENGALI_TITLE_HINT_RE = /[\u0980-\u09FF]|\b(natok|telefilm|bangla|bengali|hoichoi|chorki|poran|bohurupi|khadaan|tekka|bachelor point|boro chele|punorjonmo|mohanagar|karagar|taqdeer|priyotoma|aynabaji|surongo|hawa|taandob|utshob|borbaad|eken babu|byomkesh|feluda|srikanto|nikhoj|bojhena|dawshom|baishe|belaseshe|belashuru|raktabeej|pradhan|projapoti|pather panchali|sonar kella|harkipte|sikandar box|sakin sarisuri|networker baire)\b/i;

// Verified embeddable Bengali / Bangladeshi movies, web series & natok archives (checked via YouTube oEmbed)
const BENGALI_VERIFIED_EMBEDS = {
  // Bangladeshi Natoks & Telefilms
  "924476": { yt: "eb6mCg1dB0Y", quality: "1080p", lang: "Bengali" }, // Boro Chele (2017)
  "1031001": { yt: "RWISM3Eqn0A", quality: "1080p", lang: "Bengali" }, // Punorjonmo 3 (2022)
  "860039": { yt: "MfWl4YrnEX0", quality: "1080p", lang: "Bengali" }, // Networker Baire (2021)
  "251946": { yt: "YinXd14jlBw", quality: "HD", lang: "Bengali" }, // Housefull (Bangla Natok)
  "251319": { ytEpisodes: { "1-1": "MNa6U6J12Yk", default: "IrpXGwcBUB0" }, quality: "HD", lang: "Bengali" }, // Harkipte
  "305653": { yt: "_gKcFnGsh9Y", quality: "HD", lang: "Bengali" }, // Sikandar Box
  "158036": {
    ytEpisodes: { "1-1": "mvHheGp216g", "1-2": "WVkI9wT6n7Y", "5-1": "mvHheGp216g" },
    quality: "1080p",
    lang: "Bengali",
  }, // Bachelor Point

  // Bangladeshi Web Series & Movies
  "128073": { ytEpisodes: { "1-1": "3faL9-MKFbA" }, quality: "1080p", lang: "Bengali" }, // Mohanagar (Hoichoi Official S1E1)
  "207305": { ytEpisodes: { "1-1": "hW2c_vbVaig" }, quality: "HD", lang: "Bengali" }, // Karagar (S1E1)
  "1032048": { yt: "VFz-j5iJKS8", quality: "1080p", lang: "Bengali" }, // Priyotoma
  "925715": { yt: "ojz9cj8-3lA", quality: "1080p", lang: "Bengali" }, // Hawa
  "418325": { yt: "ufcLliVBBqk", quality: "1080p", lang: "Bengali" }, // Mirror Game (Aynabaji)

  // West Bengal Web Series (Hoichoi / Star Jalsha / Kolkata Originals)
  "85930": { ytEpisodes: { "1-1": "AGhZyt9P8eo", "1-2": "R0cR7mhjAPQ" }, quality: "1080p", lang: "Bengali" }, // Eken Babu (Hoichoi Official)
  "196996": { ytEpisodes: { "1-1": "g1EkKye_rYQ" }, quality: "1080p", lang: "Bengali" }, // Srikanto (Hoichoi Official)
  "75964": { ytEpisodes: { "1-1": "cLNmMi3AXtQ" }, quality: "HD", lang: "Bengali" }, // Byomkesh
  "231415": { ytEpisodes: { "1-1": "2AJIa9B3V64" }, quality: "1080p", lang: "Bengali" }, // Nikhoj
  "250767": { ytEpisodes: { "1-1": "-1HMbg9I8E8" }, quality: "HD", lang: "Bengali" }, // Bojhena Se Bojhena

  // West Bengal Movies (Kolkata Cinema)
  "1153230": { yt: "P4b53llGgFM", quality: "1080p", lang: "Bengali" }, // Khadaan (2024)
  "tt30702018": { yt: "sRuWSt-FwQo", quality: "1080p", lang: "Bengali" }, // Poran Jai Jolia Re (2009)
  "90843": { yt: "zwskBDw8uS0", quality: "1080p", lang: "Bengali" }, // Baishe Srabon
  "1105795": { yt: "qB2kBJf6lHI", quality: "1080p", lang: "Bengali" }, // Dawshom Awbotaar
  "400655": { yt: "zRriOhmnb4k", quality: "1080p", lang: "Bengali" }, // Belaseshe
  "718356": { yt: "93n70-EdLt4", quality: "1080p", lang: "Bengali" }, // Belashuru
  "1094073": { yt: "WrEKO5SQFwE", quality: "1080p", lang: "Bengali" }, // Raktabeej
  "717917": { yt: "wPLEYxpFlEQ", quality: "1080p", lang: "Bengali" }, // Tonic
  "1068501": { yt: "xfyWoGpeibs", quality: "1080p", lang: "Bengali" }, // Pradhan
  "490229": { yt: "pa4pwVI7NIY", quality: "1080p", lang: "Bengali" }, // Posto
  "167558": { yt: "dNV8ewKb63s", quality: "1080p", lang: "Bengali" }, // Autograph
  "164990": { yt: "aLhF9IemSYU", quality: "1080p", lang: "Bengali" }, // Sonar Kella
  "5801": { yt: "7s67L5HGw3I", quality: "1080p", lang: "Bengali" }, // Pather Panchali
};

// Title alias map so duplicate TMDB/IMDb IDs (e.g., Bachelor Point 292994 vs 158036) still hit curated playable embeds
const BENGALI_TITLE_ALIASES = {
  bachelorpoint: "158036",
  borochele: "924476",
  punorjonmo3: "1031001",
  networkerbaire: "860039",
  housefull: "251946",
  harkipte: "251319",
  sikandarbox: "305653",
  mohanagar: "128073",
  karagar: "207305",
  priyotoma: "1032048",
  hawa: "925715",
  mirrorgame: "418325",
  mirrorgameaynabaji: "418325",
  aynabaji: "418325",
  ekenbabu: "85930",
  srikanto: "196996",
  byomkesh: "75964",
  nikhoj: "231415",
  bojhenasebojhena: "250767",
  khadaan: "1153230",
  poranjaijoliare: "tt30702018",
  poranjayjoliare: "tt30702018",
  baishesrabon: "90843",
  dawshomawbotaar: "1105795",
  belaseshe: "400655",
  belashuru: "718356",
  raktabeej: "1094073",
  tonic: "717917",
  pradhan: "1068501",
  posto: "490229",
  autograph: "167558",
  thegoldenfortresssonarkella: "164990",
  sonarkella: "164990",
  patherpanchali: "5801",
};

function parseYtDurationSecs(durStr) {
  const parts = String(durStr || "").trim().split(":").map((n) => parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return (parts[0] * 3600) + (parts[1] * 60) + parts[2];
  if (parts.length === 2) return (parts[0] * 60) + parts[1];
  return 0;
}

function normPhoneticToken(w) {
  return String(w || "")
    .toLowerCase()
    .replace(/aa/g, "a")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/iya/g, "ia")
    .replace(/jay/g, "jai")
    .replace(/y/g, "i")
    .replace(/ph/g, "f")
    .replace(/bh/g, "v");
}

function isValidBengaliVideoMatch(videoTitle, targetTitle, { isSeries, season, episode, duration }) {
  const vTitle = String(videoTitle || "").trim();
  const tClean = cleanTitle(targetTitle || "").toLowerCase();
  if (!vTitle || !tClean) return false;
  if (BENGALI_JUNK_RE.test(vTitle)) return false;

  const minSecs = isSeries ? 600 : 1800;
  if ((duration || 0) < minSecs) return false;

  const stop = new Set(["the", "a", "an", "of", "and", "in", "on", "to", "movie", "film", "series", "natok", "part"]);
  const tokens = tClean.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 2 && !stop.has(w));
  if (tokens.length === 0) return false;
  const vPhon = normPhoneticToken(vTitle.toLowerCase().replace(/[^a-z0-9\s]/g, " "));
  const vRawLower = vTitle.toLowerCase();
  const matchedTokens = tokens.filter((w) => vRawLower.includes(w) || vPhon.includes(normPhoneticToken(w)));
  if (matchedTokens.length < tokens.length) return false;

  // Sequel guard: if requested title does not end with a number, reject sequel numbers right after it
  const targetHasNum = /\b([2-9]|ii|iii|iv|part\s*[2-9]|antim)\b/i.test(tClean);
  if (!targetHasNum) {
    const escaped = tokens.join("\\s+");
    const sequelRe = new RegExp(`${escaped}\\s+(?:[2-9]|ii|iii|iv|part\\s*[2-9]|season\\s*[2-9])\\b`, "i");
    if (sequelRe.test(vRawLower) && !(isSeries && season > 1)) return false;
  }

  // Episode guard for series
  if (isSeries) {
    const epNum = Math.max(1, parseInt(episode, 10) || 1);
    const epPad = String(epNum).padStart(2, "0");
    const exactEpRe = new RegExp(`(?:\\bep(?:isode)?\\s*[:\\-#.]?\\s*0?${epNum}\\b|\\be0?${epPad}\\b|\\bwebisode\\s*0?${epNum}\\b|পর্ব\\s*[-:]?\\s*0?${epNum})`, "i");
    if (!exactEpRe.test(vTitle)) {
      const rangeMatch = vTitle.match(/\bep(?:isode)?\s*[:\-#.]?\s*(\d{1,3})\s*[-–to]+\s*(\d{1,3})\b/i);
      if (rangeMatch) {
        const start = parseInt(rangeMatch[1], 10);
        const end = parseInt(rangeMatch[2], 10);
        if (!(epNum >= start && epNum <= end)) return false;
      } else {
        return false;
      }
    }
  }
  return true;
}

async function searchVerifiedYouTubeEmbed({ title, isSeries, season, episode, preferBengali }) {
  const cleanQ = cleanTitle(title || "");
  if (!cleanQ) return null;
  const s = season > 0 ? season : 1;
  const ep = episode > 0 ? episode : 1;
  const query = isSeries
    ? `${cleanQ} ${s > 1 ? `Season ${s} ` : ""}Episode ${ep} full`
    : `${cleanQ} ${preferBengali ? "full bengali movie" : "full movie"}`;

  try {
    const ytRes = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Cookie": "SOCS=CAESHAgBEhJnd3NfMjAyMzA4MTAtMF9SQzIaAmVuIAEaBgiA_LyaBg",
      },
      signal: AbortSignal.timeout(2800),
    });
    if (!ytRes.ok) return null;
    const html = await ytRes.text();
    const candidates = [];
    const seenIds = new Set();
    const re = /"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])*)"\}\].*?"lengthText":\{.*?"simpleText":"([\d:]+)"/g;
    let m;
    while ((m = re.exec(html)) !== null && candidates.length < 8) {
      const vidId = m[1];
      if (!vidId || seenIds.has(vidId)) continue;
      seenIds.add(vidId);
      const rawTitle = m[2].replace(/\\u0026/g, "&").replace(/\\"/g, '"');
      const durSecs = parseYtDurationSecs(m[3]);
      if (isValidBengaliVideoMatch(rawTitle, cleanQ, { isSeries, season: s, episode: ep, duration: durSecs })) {
        candidates.push({ vidId, rawTitle, durSecs });
      }
    }
    for (const cand of candidates.slice(0, 3)) {
      try {
        const oe = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(cand.vidId)}&format=json`, {
          signal: AbortSignal.timeout(1600),
        });
        if (oe.ok) {
          return cand;
        }
      } catch {}
    }
  } catch {}
  return null;
}

async function probeBengaliCloudArchives({ tmdbId, imdbId, title, isSeries, season, episode, isBengali, allowDynamicYt }) {
  const started = Date.now();
  const servers = [];
  const s = season > 0 ? season : 1;
  const ep = episode > 0 ? episode : 1;
  const epKey = `${s}-${ep}`;
  const aliasId = title ? BENGALI_TITLE_ALIASES[getCanonical(title)] : null;
  const curated = (tmdbId && BENGALI_VERIFIED_EMBEDS[String(tmdbId)])
    || (imdbId && BENGALI_VERIFIED_EMBEDS[String(imdbId)])
    || (aliasId && BENGALI_VERIFIED_EMBEDS[aliasId])
    || null;

  if (curated) {
    const ytId = isSeries
      ? (curated.ytEpisodes?.[epKey] || (ep === 1 && s === 1 ? curated.ytEpisodes?.default : null) || null)
      : curated.yt;
    const q = curated.quality || "1080p";
    if (ytId) {
      servers.push({
        name: "Bangla Cloud HD (YouTube)",
        url: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`,
        quality: q,
        priority: 2,
        verifiedExact: true,
        badge: `Verified (${curated.lang || "Bangla"})`,
        ping_ms: Math.max(15, Date.now() - started),
      });
    }
  }

  // Dynamic YouTube lookup for Bengali / regional / unmatched titles missing a curated match for this episode/movie
  if ((isBengali || allowDynamicYt) && title && servers.length === 0) {
    const ytHit = await searchVerifiedYouTubeEmbed({
      title,
      isSeries,
      season: s,
      episode: ep,
      preferBengali: isBengali || BENGALI_TITLE_HINT_RE.test(title),
    });
    if (ytHit) {
      servers.push({
        name: "Bangla Cloud HD (YouTube)",
        url: `https://www.youtube.com/embed/${ytHit.vidId}?autoplay=1&rel=0&modestbranding=1`,
        quality: "HD",
        priority: isBengali ? 2 : 4,
        verifiedExact: true,
        badge: isBengali ? "Verified (Bangla)" : "Verified (YouTube)",
        ping_ms: Math.max(20, Date.now() - started),
      });
    }
  }

  return servers;
}

async function verifyAvailableEmbedServers(candidates, context) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return { embedUrls: [], clientCheckServers: [] };
  }
  const results = await Promise.all(candidates.map((s) => probeSingleEmbedServer(s, context)));
  const clientCheckServers = results.filter((s) => s && s.clientVerify);
  const alive = results.filter((s) => s && !s.clientVerify);
  const hasBackendVerified = alive.some((s) => Boolean(s.verifiedExact));
  if (!hasBackendVerified && !context?.hasDirectStreams) {
    return { embedUrls: [], clientCheckServers };
  }
  alive.sort((a, b) => {
    if (Boolean(a.verifiedExact) !== Boolean(b.verifiedExact)) {
      return a.verifiedExact ? -1 : 1;
    }
    if ((a.priority || 9) !== (b.priority || 9)) {
      return (a.priority || 9) - (b.priority || 9);
    }
    if ((a.quality === "CAM") !== (b.quality === "CAM")) {
      return a.quality === "CAM" ? 1 : -1;
    }
    return (a.ping_ms || 999) - (b.ping_ms || 999);
  });
  return {
    embedUrls: alive.slice(0, 7),
    clientCheckServers,
  };
}

let sportsCache = null;
let sportsCacheTime = 0;

function resolveChannelName(name) {
  const lower = (name || "").toLowerCase();
  if (lower.includes("cricket") || lower.includes("willow")) {
    if (lower.includes("willow")) return "Willow Cricket HD US";
    if (lower.includes("astro")) return "ASTRO CRICKET HD";
    if (lower.includes("fox")) return "FOX Sports 501 Cricket HD AU";
    return "Sky Sports Cricket FHD UK";
  }
  if (lower.includes("premier league") || lower.includes("premier")) {
    if (lower.includes("canal")) return "Canal+ Premier League HD FR";
    return "Sky Sports Premier League FHD UK";
  }
  if (lower.includes("football") || lower.includes("soccer") || lower.includes("bundesliga")) {
    if (lower.includes("tnt")) return "TNT Sports 1 FHD UK";
    if (lower.includes("bein")) return "beIN Sports HD US";
    if (lower.includes("bundesliga")) return "Sky Sport Bundesliga 5 FHD DE";
    return "Sky Sports Football FHD UK";
  }
  if (lower.includes("tnt")) return "TNT Sports 1 FHD UK";
  if (lower.includes("bein")) return "beIN Sports HD US";
  if (lower.includes("espn")) return "ESPN HD US";
  if (lower.includes("fox")) return "Fox Sports 1 FHD US";
  if (lower.includes("f1") || lower.includes("formula")) return "Sky Sports F1 FHD UK";
  if (lower.includes("tennis")) return "Sky Sports Tennis FHD UK";
  if (lower.includes("golf")) return "Sky Sports Golf FHD UK";
  return name || "Sky Sports Cricket FHD UK";
}

function decodeBase64UrlText(str) {
  let s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Buffer.from(s, "base64").toString("utf8");
}

function extractStreamUrl(html) {
  if (!html) return null;
  // Method 1: Check for direct m3u8 in html
  const directMatch = html.match(/https:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/);
  if (directMatch && directMatch[0]) {
    return directMatch[0];
  }

  // Method 2: cdnlivetv OPlayer `var chunk='b64'; ... source:{src:outVar}` decoder
  try {
    const varsMap = new Map();
    const varRegex = /\bvar\s+([A-Za-z0-9_]+)\s*=\s*'([^']+)'/g;
    let m;
    while ((m = varRegex.exec(html)) !== null) {
      try {
        varsMap.set(m[1], decodeBase64UrlText(m[2]));
      } catch {}
    }

    const srcMatch = html.match(/source\s*:\s*\{\s*src\s*:\s*([A-Za-z0-9_]+)/);
    if (srcMatch && srcMatch[1]) {
      const srcVar = srcMatch[1];
      const exprMatch = html.match(new RegExp(`\\bvar\\s+${srcVar}\\s*=\\s*([^;]+);`));
      if (exprMatch && exprMatch[1]) {
        const argMatches = [...exprMatch[1].matchAll(/\(([A-Za-z0-9_]+)\)/g)];
        const assembled = argMatches.map(x => varsMap.get(x[1]) || "").join("");
        if (assembled.startsWith("https://") && (assembled.includes(".m3u8") || assembled.includes("/playlist"))) {
          return assembled;
        }
      }
    }
  } catch {}

  // Method 3: Sequential Base64Url chunks starting at "https" (`aHR0cHM`)
  const startIdx = html.indexOf("aHR0cHM");
  if (startIdx >= 0) {
    const slice = html.slice(Math.max(0, startIdx - 40), startIdx + 2500);
    const quotes = slice.match(/'([A-Za-z0-9+/_-]{2,})'/g) || [];
    let decoded = "";
    for (const q of quotes) {
      const raw = q.slice(1, -1);
      if (!decoded && raw !== "aHR0cHM") continue;
      try {
        decoded += decodeBase64UrlText(raw);
      } catch {}
      if (decoded.startsWith("https://") && decoded.includes(".m3u8") && decoded.includes("token=")) {
        return decoded;
      }
    }
    if (decoded.startsWith("https://") && (decoded.includes(".m3u8") || decoded.includes("/playlist"))) {
      return decoded;
    }
  }

  return null;
}

function generateCleanPlayerHtml(channelName, streamUrl) {
  const urlStr = streamUrl || "";
  const lower = (channelName || "").toLowerCase();
  const isCricket = lower.includes("cricket") || lower.includes("willow");
  const isFootball = lower.includes("premier") || lower.includes("football") || lower.includes("soccer") || lower.includes("bundesliga");

  let pillsHtml = "";
  if (isCricket) {
    pillsHtml = `<div class="alt-pills">
      <span class="alt-label">Switch Live Server:</span>
      <a href="/api/sports-stream?name=Sky%20Sports%20Cricket%20FHD%20UK" class="alt-btn active">Sky Cricket</a>
      <a href="/api/sports-stream?name=Willow%20Cricket%20HD%20US" class="alt-btn">Willow HD</a>
      <a href="/api/sports-stream?name=ASTRO%20CRICKET%20HD" class="alt-btn">Astro Cricket</a>
      <a href="/api/sports-stream?name=FOX%20Sports%20501%20Cricket%20HD%20AU" class="alt-btn">Fox 501</a>
    </div>`;
  } else if (isFootball) {
    pillsHtml = `<div class="alt-pills">
      <span class="alt-label">Switch Live Server:</span>
      <a href="/api/sports-stream?name=Sky%20Sports%20Premier%20League%20FHD%20UK" class="alt-btn active">Premier League</a>
      <a href="/api/sports-stream?name=Sky%20Sports%20Football%20FHD%20UK" class="alt-btn">Sky Football</a>
      <a href="/api/sports-stream?name=TNT%20Sports%201%20FHD%20UK" class="alt-btn">TNT Sports 1</a>
      <a href="/api/sports-stream?name=Canal%2B%20Premier%20League%20HD%20FR" class="alt-btn">Canal+ PL</a>
    </div>`;
  } else {
    pillsHtml = `<div class="alt-pills">
      <span class="alt-label">Switch Live Server:</span>
      <a href="/api/sports-stream?name=Sky%20Sports%20Main%20Event%20FHD%20UK" class="alt-btn active">Main Event</a>
      <a href="/api/sports-stream?name=ESPN%20HD%20US" class="alt-btn">ESPN HD</a>
      <a href="/api/sports-stream?name=TNT%20Sports%201%20FHD%20UK" class="alt-btn">TNT Sports</a>
      <a href="/api/sports-stream?name=Sky%20Sports%20Cricket%20FHD%20UK" class="alt-btn">Cricket HD</a>
    </div>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${channelName} - moviehub.stream Live Sports</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%; height: 100%; background: #000;
      overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    #playerContainer {
      position: relative; width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center; background: #000;
    }
    video {
      width: 100%; height: 100%; object-fit: contain; background: #000;
    }
    .live-top-bar {
      position: absolute; top: 12px; left: 14px; right: 14px;
      display: flex; align-items: center; justify-content: space-between;
      pointer-events: none; z-index: 30; gap: 8px; flex-wrap: wrap;
    }
    .live-pill {
      display: inline-flex; align-items: center; gap: 7px;
      background: rgba(14, 20, 36, 0.92); backdrop-filter: blur(10px);
      padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.2);
      font-size: 12px; font-weight: 700; color: #fff;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.7);
      pointer-events: auto;
    }
    .live-dot {
      width: 8px; height: 8px; background: #ff2a2a; border-radius: 50%;
      box-shadow: 0 0 10px #ff2a2a; animation: pulse 1.4s infinite;
    }
    @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(0.8); } 100% { opacity: 1; transform: scale(1); } }

    .alt-pills {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      pointer-events: auto;
    }
    .alt-label {
      font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;
      display: none;
    }
    @media (min-width: 600px) {
      .alt-label { display: inline-block; }
    }
    .alt-btn {
      display: inline-flex; align-items: center;
      background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #e2e8f0; font-size: 11.5px; font-weight: 600;
      padding: 5px 11px; border-radius: 16px; text-decoration: none;
      transition: all 0.2s ease;
    }
    .alt-btn:hover, .alt-btn.active {
      background: #e50914; border-color: #ff3344; color: #fff;
      box-shadow: 0 0 12px rgba(229, 9, 20, 0.5);
    }

    .status-overlay {
      position: absolute; inset: 0;
      background: rgba(6, 10, 18, 0.95);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #fff; z-index: 20; text-align: center; padding: 24px 16px;
      transition: opacity 0.3s ease;
    }
    .status-overlay.hidden { opacity: 0; pointer-events: none; }
    .spinner {
      width: 46px; height: 46px; border: 3.5px solid rgba(229, 9, 20, 0.2);
      border-top-color: #e50914; border-radius: 50%;
      animation: spin 0.8s linear infinite; margin-bottom: 16px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .status-title { font-size: 18px; font-weight: 700; margin-bottom: 8px; color: #fff; }
    .status-desc { font-size: 13.5px; color: #94a3b8; max-width: 420px; line-height: 1.5; margin-bottom: 20px; }
    .action-row {
      display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
    }
    .reload-btn {
      background: #e50914; color: #fff; border: none;
      font-size: 13px; font-weight: 700; padding: 10px 24px; border-radius: 20px;
      cursor: pointer; box-shadow: 0 4px 16px rgba(229, 9, 20, 0.5);
      transition: background 0.2s;
    }
    .reload-btn:hover { background: #b80710; }

    @media (max-width: 600px) {
      .live-top-bar { top: 8px; left: 8px; right: 8px; }
      .live-pill { font-size: 11px; padding: 4px 10px; }
      .alt-btn { font-size: 10.5px; padding: 4px 8px; }
      .status-title { font-size: 16px; }
      .status-desc { font-size: 12.5px; }
    }
  </style>
</head>
<body>
  <div id="playerContainer">
    <div class="live-top-bar">
      <div class="live-pill">
        <span class="live-dot"></span>
        <span>LIVE • ${channelName}</span>
      </div>
      ${pillsHtml}
    </div>

    <div class="status-overlay" id="statusOverlay">
      <div class="spinner" id="spinner"></div>
      <div class="status-title" id="statusTitle">Connecting Live Broadcast...</div>
      <div class="status-desc" id="statusDesc">Establishing direct HD sports feed</div>
      <div class="action-row" id="actionRow" style="display:none;">
        <button class="reload-btn" onclick="location.reload()">Retry Feed</button>
      </div>
    </div>

    <video id="videoPlayer" controls autoplay playsinline preload="auto"></video>
  </div>

  <script>
    const streamUrl = "${urlStr}";
    const channelName = "${channelName}";
    const video = document.getElementById('videoPlayer');
    const overlay = document.getElementById('statusOverlay');
    const spinner = document.getElementById('spinner');
    const statusTitle = document.getElementById('statusTitle');
    const statusDesc = document.getElementById('statusDesc');
    const actionRow = document.getElementById('actionRow');

    function showError(msg, sub) {
      if (overlay) {
        overlay.classList.remove('hidden');
        if (spinner) spinner.style.display = 'none';
        if (statusTitle) statusTitle.textContent = msg || 'Broadcast Unavailable';
        if (statusDesc) statusDesc.textContent = sub || 'This stream is syncing. Switch to another live server above.';
        if (actionRow) actionRow.style.display = 'flex';
      }
      try {
        window.parent.postMessage({ type: 'stream_error', channel: channelName }, '*');
      } catch (e) {}
    }

    function hideOverlay() {
      if (overlay) overlay.classList.add('hidden');
      try {
        window.parent.postMessage({ type: 'stream_playing', channel: channelName }, '*');
      } catch (e) {}
    }

    if (!streamUrl || streamUrl === 'null' || streamUrl.length < 10) {
      // Fallback to direct client-side CDN player iframe when server egress IP is rate-limited
      const container = document.getElementById('playerContainer');
      if (video) video.style.display = 'none';
      const frame = document.createElement('iframe');
      frame.src = 'https://api.cdnlivetv.tv/api/v1/channels/player/?name=' + encodeURIComponent(channelName) + '&code=&user=cdnlivetv&plan=free';
      frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;z-index:10;';
      frame.setAttribute('allowfullscreen', 'true');
      frame.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
      frame.setAttribute('referrerpolicy', 'no-referrer');
      frame.onload = hideOverlay;
      if (container) container.appendChild(frame);
      setTimeout(hideOverlay, 1200);
    } else if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        maxBufferLength: 30,
        manifestLoadingMaxRetry: 6,
        manifestLoadingRetryDelay: 1000,
        levelLoadingMaxRetry: 5,
        fragLoadingMaxRetry: 6
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, function() {
        video.play().catch(function() {
          video.muted = true;
          video.play();
        });
        setTimeout(hideOverlay, 400);
      });

      let retryCount = 0;
      hls.on(Hls.Events.ERROR, function(event, data) {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              retryCount++;
              if (retryCount <= 5) {
                setTimeout(function() { hls.startLoad(); }, 1200);
              } else {
                showError('Broadcast Syncing', 'Network feed reconnecting. Please retry or choose another server above.');
              }
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              showError('Reconnecting Stream...', 'Attempting to resume broadcast.');
              setTimeout(function() { hls.startLoad(); }, 2000);
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', function() {
        video.play().catch(function() {
          video.muted = true;
          video.play();
        });
        hideOverlay();
      });
      video.onerror = function() {
        showError('Stream Reconnecting', 'Unable to play stream on this device. Switch server above.');
      };
    }

    video.addEventListener('playing', hideOverlay);
  </script>
</body>
</html>`;
}

async function fetchCdnLiveStreamUrl(channel) {
  const hosts = [
    `https://api.cdnlivetv.tv/api/v1/channels/player/?name=${encodeURIComponent(channel)}&code=&user=cdnlivetv&plan=free`,
    `https://cdnlivetv.tv/api/v1/channels/player/?name=${encodeURIComponent(channel)}&code=&user=cdnlivetv&plan=free`,
  ];
  for (const targetUrl of hosts) {
    try {
      const res = await fetch(targetUrl, {
        headers: {
          "User-Agent": USER_AGENT,
          "Referer": "https://cdnlivetv.tv/",
          "Accept": "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(4500),
      });
      if (res.ok) {
        const html = await res.text();
        const extracted = extractStreamUrl(html);
        if (extracted) return extracted;
      }
    } catch {}
  }
  return null;
}

async function handleSportsStream(params) {
  const rawName = params.name || params.channel || "Sky Sports Cricket FHD UK";
  const channelName = resolveChannelName(rawName);

  let streamUrl = await fetchCdnLiveStreamUrl(channelName);

  // If extraction failed, try fallback to primary online channel for this sport
  if (!streamUrl) {
    const lower = channelName.toLowerCase();
    const fallbackChannel = (lower.includes("cricket") || lower.includes("willow"))
      ? "Willow Cricket HD US"
      : ((lower.includes("premier") || lower.includes("football"))
        ? "Sky Sports Premier League FHD UK"
        : "Sky Sports Main Event FHD UK");

    if (fallbackChannel !== channelName) {
      streamUrl = await fetchCdnLiveStreamUrl(fallbackChannel);
    }
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: generateCleanPlayerHtml(channelName, streamUrl)
  };
}

async function handleSports(params) {
  const now = Date.now();
  if (sportsCache && (now - sportsCacheTime < 60000)) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=60, s-maxage=120"
      },
      body: JSON.stringify(sportsCache),
    };
  }

  try {
    const [eventsRes, channelsRes] = await Promise.all([
      fetch("https://api.cdnlivetv.tv/api/v1/events/sports/?user=cdnlivetv&plan=free", {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(6000)
      }).then(r => r.json()).catch(() => null),
      fetch("https://api.cdnlivetv.tv/api/v1/channels/?user=cdnlivetv&plan=free", {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(6000)
      }).then(r => r.json()).catch(() => null)
    ]);

    const rawEvents = eventsRes?.["cdn-live-tv"] || {};
    const sportsCategories = Object.keys(rawEvents).filter(k => !k.startsWith("total_") && Array.isArray(rawEvents[k]));

    const matches = [];
    for (const sport of sportsCategories) {
      for (const ev of (rawEvents[sport] || [])) {
        if (!ev.event) continue;
        const hasChannels = ev.channels && ev.channels.length > 0;
        matches.push({
          id: ev.gameID || Math.random().toString(36).slice(2),
          sport,
          event: ev.event,
          home_team: ev.homeTeam || ev.event.split(" vs ")[0] || "Home",
          away_team: ev.awayTeam || ev.event.split(" vs ")[1] || "Away",
          home_logo: ev.homeTeamIMG || "",
          away_logo: ev.awayTeamIMG || "",
          tournament: ev.tournament || sport,
          country: ev.country || "",
          country_flag: ev.countryIMG || "",
          start: ev.start || "",
          time: ev.time || "",
          status: ev.status === "LIVE" ? "live" : (ev.status === "FT" ? "ended" : "upcoming"),
          has_stream: hasChannels,
          channels: (ev.channels || []).map((ch, idx) => {
            const chName = ch.channel_name || `Server ${idx + 1}`;
            return {
              id: ch.id || String(idx),
              name: chName,
              url: `/api/sports-stream?name=${encodeURIComponent(chName)}`
            };
          })
        });
      }
    }

    // Prioritize live matches, then events with active stream channels
    matches.sort((a, b) => {
      if (a.status === "live" && b.status !== "live") return -1;
      if (b.status === "live" && a.status !== "live") return 1;
      if (a.has_stream && !b.has_stream) return -1;
      if (b.has_stream && !a.has_stream) return 1;
      return 0;
    });

    const rawChannels = channelsRes?.channels || [];
    const sportsTvChannels = rawChannels
      .filter(c => /sport|espn|tnt|bein|sky|fox|dazn|nba|nfl|mlb|nhl|cricket|tennis|golf|wwe|willow|astro|football|soccer|premier|laliga|serie|bundesliga/i.test(c.name))
      .map(c => ({
        name: c.name,
        url: `/api/sports-stream?name=${encodeURIComponent(c.name)}`,
        status: c.status || "online"
      }));

    // Prioritize Cricket and Football channels to the very front
    sportsTvChannels.sort((a, b) => {
      const isCricketA = /cricket|willow/i.test(a.name);
      const isCricketB = /cricket|willow/i.test(b.name);
      if (isCricketA && !isCricketB) return -1;
      if (isCricketB && !isCricketA) return 1;

      const isFootballA = /premier league|football|soccer|bundesliga|golazo/i.test(a.name);
      const isFootballB = /premier league|football|soccer|bundesliga|golazo/i.test(b.name);
      if (isFootballA && !isFootballB) return -1;
      if (isFootballB && !isFootballA) return 1;

      const isMajorA = /tnt|bein|sky|espn/i.test(a.name);
      const isMajorB = /tnt|bein|sky|espn/i.test(b.name);
      if (isMajorA && !isMajorB) return -1;
      if (isMajorB && !isMajorA) return 1;

      return 0;
    });

    const result = {
      total_matches: matches.length,
      live_count: matches.filter(m => m.status === "live" || m.has_stream).length,
      categories: sportsCategories,
      matches,
      channels: sportsTvChannels
    };

    sportsCache = result;
    sportsCacheTime = now;

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=60, s-maxage=120"
      },
      body: JSON.stringify(result),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
      body: JSON.stringify({ error: err.message }),
    };
  }
}

async function handlePlatforms() {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: JSON.stringify(PLATFORMS),
  };
}

function getPlatformUrl(platformKey, pageIdx, params) {
  let url;
  switch (platformKey) {
    case "netflix":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=netflix&items_per_page=30`;
      break;
    case "primevideo":
    case "prime":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=primeVideo&items_per_page=30`;
      break;
    case "disney":
    case "hotstar":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=disney&items_per_page=30`;
      break;
    case "appletv":
    case "apple":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=appleTV&items_per_page=30`;
      break;
    case "hulu":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=hulu&items_per_page=30`;
      break;
    case "zee5":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=zee5&items_per_page=30`;
      break;
    case "viu":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=viu&items_per_page=30`;
      break;
    case "vivamax":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=vivamax&items_per_page=30`;
      break;
    case "hoichoi":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=hoichoi&items_per_page=30`;
      break;
    // Studio Universes
    case "marvel":
      url = `https://api2.imdb3.shop/api/tranding?id=42&items_per_page=18&page=${pageIdx}`;
      break;
    case "dc":
      url = `https://api2.imdb3.shop/api/tranding?id=58&items_per_page=18&page=${pageIdx}`;
      break;
    case "anime":
      url = `https://api2.imdb3.shop/api/tranding?id=30&items_per_page=18&page=${pageIdx}`;
      break;
    case "kdrama":
      url = `https://api2.imdb3.shop/api/tranding?id=18&items_per_page=18&page=${pageIdx}`;
      break;
    case "bollywood":
      url = `https://api2.imdb3.shop/api/tranding?id=14&items_per_page=18&page=${pageIdx}`;
      break;
    case "hollywood":
      url = `https://api2.imdb3.shop/api/tranding?id=13&items_per_page=18&page=${pageIdx}`;
      break;
    case "boxoffice":
      url = `https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=${pageIdx}`;
      break;
    case "dubbed":
    case "dubbed_series":
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&type=2&items_per_page=30`;
      break;
    default:
      url = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=${platformKey}&items_per_page=30`;
  }

  if (params && params.media_type === "movie") url += "&type=1";
  else if (params && (params.media_type === "tv" || params.media_type === "series")) url += "&type=2";

  if (params && params.sort_by === "rating") url += "&sort_by=rating";
  else if (params && params.sort_by === "date") url += "&sort_by=date";

  return url;
}

const TMDB_DEFAULT_KEY = "15d2ea6d0dc1d476efbca3eba2b9bbfb";

async function fetchTmdbJson(endpoint, timeoutMs = 4500) {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : "/" + endpoint;
  const readToken = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = readToken || process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY || TMDB_DEFAULT_KEY;
  const isBearer = Boolean(readToken || (apiKey && (apiKey.startsWith("ey") || apiKey.length > 40)));
  const sep = cleanEndpoint.includes("?") ? "&" : "?";
  const fullUrl = isBearer
    ? `https://api.themoviedb.org/3${cleanEndpoint}`
    : `https://api.themoviedb.org/3${cleanEndpoint}${sep}api_key=${encodeURIComponent(apiKey)}`;
  const headers = { "Accept": "application/json", "User-Agent": USER_AGENT };
  if (isBearer) headers["Authorization"] = `Bearer ${apiKey}`;

  const res = await fetch(fullUrl, { headers, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) return { ok: false, status: res.status, data: null };
  const data = await res.json();
  return { ok: true, status: res.status, data };
}

function mapTmdbDiscoverItem(item, forceType = null, tag = "JioHotstar") {
  if (!item || !item.id || !item.poster_path) return null;
  const isSeries = forceType === "series" || (forceType !== "movie" && Boolean(item.name || item.first_air_date || item.media_type === "tv"));
  const title = cleanTitle(item.title || item.name || "Untitled");
  const year = extractYear(item.release_date || item.first_air_date || "2025");
  const rating = typeof item.vote_average === "number" && item.vote_average > 0 ? item.vote_average.toFixed(1) : "8.0";

  return {
    id: { provider: "tmdb", value: String(item.id) },
    tmdb_id: String(item.id),
    title,
    media_type: isSeries ? "series" : "movie",
    year,
    rating,
    tag,
    poster_url: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
    season_count: null,
  };
}

const JIOHOTSTAR_CURATED_SHOWS = [
  { id: { provider: "tmdb", value: "100612" }, tmdb_id: "100612", title: "Special Ops", media_type: "series", year: "2020", rating: "8.2", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/Alt3SumKnwARDJTUnkEKQrttSBd.jpg" },
  { id: { provider: "tmdb", value: "104913" }, tmdb_id: "104913", title: "Aarya", media_type: "series", year: "2020", rating: "7.3", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/iOHVrpLgwFwqGI2jZQgVGgdIczT.jpg" },
  { id: { provider: "tmdb", value: "88177" }, tmdb_id: "88177", title: "Criminal Justice", media_type: "series", year: "2019", rating: "7.7", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/eac9ylXW2mazqOI5L50uY9Rvmxr.jpg" },
  { id: { provider: "tmdb", value: "100911" }, tmdb_id: "100911", title: "Asur", media_type: "series", year: "2020", rating: "7.8", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/aw8W6JCrE3zsQexfvsu4cDjb1ub.jpg" },
  { id: { provider: "tmdb", value: "218953" }, tmdb_id: "218953", title: "The Night Manager", media_type: "series", year: "2023", rating: "7.5", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/1anVoLwguecmFqsNx0Ic8cIzmuW.jpg" },
  { id: { provider: "tmdb", value: "203832" }, tmdb_id: "203832", title: "Taaza Khabar", media_type: "series", year: "2023", rating: "6.8", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/zRrF8oj20lhd2jU0Yj9dg4sP5z5.jpg" },
  { id: { provider: "tmdb", value: "232282" }, tmdb_id: "232282", title: "The Freelancer", media_type: "series", year: "2023", rating: "7.2", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/bBfc5rSZkp78cASi7zvF9pjhIbX.jpg" },
  { id: { provider: "tmdb", value: "116479" }, tmdb_id: "116479", title: "Anupamaa", media_type: "series", year: "2020", rating: "7.0", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/i3ZcFxUiGr6HV5yv1i6n7uKHyj7.jpg" },
  { id: { provider: "tmdb", value: "123888" }, tmdb_id: "123888", title: "Rudra: The Edge of Darkness", media_type: "series", year: "2022", rating: "7.1", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/5EP4jCFSf5eYONcslGnpxkTnvId.jpg" },
  { id: { provider: "tmdb", value: "241926" }, tmdb_id: "241926", title: "Showtime", media_type: "series", year: "2024", rating: "6.8", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/5uHhZfnAzZYzSKkZo1fpiqwsnPq.jpg" },
  { id: { provider: "tmdb", value: "228718" }, tmdb_id: "228718", title: "The Trial", media_type: "series", year: "2023", rating: "6.8", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/3IuvPJWRLDsqPjWZu02BLGG38tw.jpg" },
  { id: { provider: "tmdb", value: "130780" }, tmdb_id: "130780", title: "Bigg Boss OTT", media_type: "series", year: "2021", rating: "6.4", tag: "JioHotstar", poster_url: "https://image.tmdb.org/t/p/w500/ev0pJtwCG0oeaQHSO2VToMEPyne.jpg" },
];

const ULLU_CURATED_SHOWS = [
  { id: { provider: "tmdb", value: "97072" }, tmdb_id: "97072", title: "Charmsukh", media_type: "series", year: "2019", rating: "7.0", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/6Kt9zIsrtqs1x1XyNFxOeEjlkKB.jpg" },
  { id: { provider: "tmdb", value: "125364" }, tmdb_id: "125364", title: "Palang Tod", media_type: "series", year: "2020", rating: "6.5", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/3jAeJu40uKy0ondWdzQxu0A97MT.jpg" },
  { id: { provider: "tmdb", value: "237560" }, tmdb_id: "237560", title: "Chachi No.1", media_type: "series", year: "2023", rating: "7.2", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/mZI0Zdfh2fCAoL9vbZhmTmh7Dob.jpg" },
  { id: { provider: "tmdb", value: "102790" }, tmdb_id: "102790", title: "Riti Riwaj", media_type: "series", year: "2020", rating: "6.0", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/iPrnyIxy5Zyp1eHFbIMlAXFXLtN.jpg" },
  { id: { provider: "tmdb", value: "99292" }, tmdb_id: "99292", title: "Kavita Bhabhi", media_type: "series", year: "2020", rating: "6.2", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/90klBhJAEFAtNskA5NUWsaK9BFt.jpg" },
  { id: { provider: "tmdb", value: "129155" }, tmdb_id: "129155", title: "Dunali", media_type: "series", year: "2021", rating: "7.2", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/vpWxLTvREEaZaQccWZUoDRBDca2.jpg" },
  { id: { provider: "tmdb", value: "85648" }, tmdb_id: "85648", title: "Wanna Have A Good Time", media_type: "series", year: "2019", rating: "6.4", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/moCd79aZINa4OnLX9xhI2txCWH9.jpg" },
  { id: { provider: "tmdb", value: "99291" }, tmdb_id: "99291", title: "Tadap", media_type: "series", year: "2019", rating: "6.0", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/yjXVGfkmlj3Pg2lSmmnInFXu4df.jpg" },
  { id: { provider: "tmdb", value: "216701" }, tmdb_id: "216701", title: "Shahad", media_type: "series", year: "2022", rating: "7.2", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/8mzpaMaRFLK150iS3yVGa9ovc42.jpg" },
  { id: { provider: "tmdb", value: "92862" }, tmdb_id: "92862", title: "Size Matters", media_type: "series", year: "2019", rating: "7.2", tag: "ULLU", poster_url: "https://image.tmdb.org/t/p/w500/eH6hLEXTcm6is8FumeMtEAeqS6E.jpg" },
];

const BANGLADESHI_NATOK_CATALOG = [
  { id: { provider: "tmdb", value: "158036" }, tmdb_id: "158036", title: "Bachelor Point", media_type: "series", year: "2018", rating: "8.4", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/1GoiEwNggkR0vxVS1WnQXLaiqTk.jpg" },
  { id: { provider: "tmdb", value: "924476" }, tmdb_id: "924476", title: "Boro Chele", media_type: "movie", year: "2017", rating: "7.0", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/yqEeLmMZo56eom2goNjHwNcC4XC.jpg" },
  { id: { provider: "tmdb", value: "1031001" }, tmdb_id: "1031001", title: "Punorjonmo 3", media_type: "movie", year: "2022", rating: "6.7", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/ubhYjfhWFIwXhk6zY30sqKuwJer.jpg" },
  { id: { provider: "tmdb", value: "860039" }, tmdb_id: "860039", title: "Networker Baire", media_type: "movie", year: "2021", rating: "6.8", tag: "BD Telefilm", poster_url: "https://image.tmdb.org/t/p/w500/s0ZT1JyokLTV9vcvARzAaJNtRVQ.jpg" },
  { id: { provider: "tmdb", value: "251946" }, tmdb_id: "251946", title: "Housefull", media_type: "series", year: "2008", rating: "8.5", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/9CZ47mLkULXOOa5cNcRW4Sm3ChB.jpg" },
  { id: { provider: "tmdb", value: "251319" }, tmdb_id: "251319", title: "Harkipte", media_type: "series", year: "2011", rating: "8.2", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/am6VGisF7Ut3MlMvbKAhGQclvJ1.jpg" },
  { id: { provider: "tmdb", value: "305653" }, tmdb_id: "305653", title: "Sikandar Box", media_type: "series", year: "2012", rating: "7.5", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/bWx4GvdVN5K7TOzVfckiBt4BbEk.jpg" },
  { id: { provider: "tmdb", value: "1007938" }, tmdb_id: "1007938", title: "Punorjonmo", media_type: "movie", year: "2021", rating: "7.5", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/mnPEFDN6hb41I536OY8DHdFJ5lN.jpg" },
  { id: { provider: "tmdb", value: "1007941" }, tmdb_id: "1007941", title: "Punorjonmo 2", media_type: "movie", year: "2021", rating: "7.0", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/u0Zrilq7ocTG2FDe0UzF0nmNxXn.jpg" },
  { id: { provider: "tmdb", value: "31588" }, tmdb_id: "31588", title: "Sakin Sarisuri", media_type: "series", year: "2009", rating: "7.8", tag: "BD Natok", poster_url: "https://image.tmdb.org/t/p/w500/6OownwAixINynZouHrWcELJdZ0t.jpg" }
];

const BANGLADESHI_CURATED_CATALOG = [
  { id: { provider: "tmdb", value: "1216385" }, tmdb_id: "1216385", title: "Toofan", media_type: "movie", year: "2024", rating: "8.0", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/pgkrMs6XKEcJhVPHsA0bZRQJbDx.jpg" },
  { id: { provider: "tmdb", value: "128073" }, tmdb_id: "128073", title: "Mohanagar", media_type: "series", year: "2021", rating: "8.1", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/bhmI8l62JIc0AuURN4ZL7i6t82K.jpg" },
  { id: { provider: "tmdb", value: "925715" }, tmdb_id: "925715", title: "Hawa", media_type: "movie", year: "2022", rating: "7.1", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/19JrYJIicR7vqiDmjdsTRXUHMFK.jpg" },
  { id: { provider: "tmdb", value: "207305" }, tmdb_id: "207305", title: "Karagar", media_type: "series", year: "2022", rating: "7.3", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/8tLoJ31NLwhlP5PjJItBCptRV4t.jpg" },
  { id: { provider: "tmdb", value: "1055288" }, tmdb_id: "1055288", title: "Surongo", media_type: "movie", year: "2023", rating: "7.0", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/q5OshR7S6ZKWvPr5lqIh5hfUxo2.jpg" },
  { id: { provider: "tmdb", value: "114809" }, tmdb_id: "114809", title: "Taqdeer", media_type: "series", year: "2020", rating: "7.9", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/nXgDr8WmsTRkzHvAKqYuLN991lS.jpg" },
  { id: { provider: "tmdb", value: "1032048" }, tmdb_id: "1032048", title: "Priyotoma", media_type: "movie", year: "2023", rating: "6.2", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/bbVlVUS5KAO0XLKhSr5oNbbRXbG.jpg" },
  { id: { provider: "tmdb", value: "204740" }, tmdb_id: "204740", title: "Kaiser", media_type: "series", year: "2022", rating: "8.2", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/drV0HP8Mf5DZnp4y15PEU34SEqi.jpg" },
  { id: { provider: "tmdb", value: "1396122" }, tmdb_id: "1396122", title: "Taandob", media_type: "movie", year: "2025", rating: "7.8", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/iplMLlXU1BgmTz4xviILTOlECYL.jpg" },
  { id: { provider: "tmdb", value: "205845" }, tmdb_id: "205845", title: "Syndicate", media_type: "series", year: "2022", rating: "7.5", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/si5X3UeJNiwQKkR5iV4pWpn5szy.jpg" },
  { id: { provider: "tmdb", value: "1443184" }, tmdb_id: "1443184", title: "Utshob", media_type: "movie", year: "2025", rating: "8.7", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/oA3mmn4fqiNVbspRsON1gVEHOzG.jpg" },
  { id: { provider: "tmdb", value: "219324" }, tmdb_id: "219324", title: "Myself Allen Swapan", media_type: "series", year: "2023", rating: "8.1", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/3ew3uTW9qlzHHafyXDWLHoXoqyX.jpg" },
  { id: { provider: "tmdb", value: "865951" }, tmdb_id: "865951", title: "Poran", media_type: "movie", year: "2022", rating: "7.3", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/yaiVJIEoPmwxXz1LZyjNT5fCpgx.jpg" },
  { id: { provider: "tmdb", value: "197610" }, tmdb_id: "197610", title: "Pett Kata Shaw", media_type: "series", year: "2022", rating: "7.4", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/dNQ2bAOiZLJdQoYEFz0wWhOKgZV.jpg" },
  { id: { provider: "tmdb", value: "418325" }, tmdb_id: "418325", title: "Mirror Game (Aynabaji)", media_type: "movie", year: "2016", rating: "7.9", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/1Cz5Q7PH2JklNV7OzMkTenPGrEf.jpg" },
  { id: { provider: "tmdb", value: "91777" }, tmdb_id: "91777", title: "Monpura", media_type: "movie", year: "2009", rating: "7.8", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/b4brqc4JBjXYy8thlKAoP5jFVH0.jpg" },
  { id: { provider: "tmdb", value: "158036" }, tmdb_id: "158036", title: "Bachelor Point", media_type: "series", year: "2018", rating: "8.4", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/1GoiEwNggkR0vxVS1WnQXLaiqTk.jpg" },
  { id: { provider: "tmdb", value: "217103" }, tmdb_id: "217103", title: "Guti", media_type: "series", year: "2023", rating: "7.0", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/d8XvnfOJg7Az34N4jeCvy9KD3om.jpg" },
  { id: { provider: "tmdb", value: "282310" }, tmdb_id: "282310", title: "Feu", media_type: "series", year: "2025", rating: "7.8", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/xIEoQcBq7dTkGOGlCvy7yvHVzLC.jpg" },
  { id: { provider: "tmdb", value: "1016346" }, tmdb_id: "1016346", title: "MR-9: Do or Die", media_type: "movie", year: "2023", rating: "6.3", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/yF2g3MDacpZTMywh97qghW6Y0H4.jpg" },
  { id: { provider: "tmdb", value: "482239" }, tmdb_id: "482239", title: "Dhaka Attack", media_type: "movie", year: "2017", rating: "6.7", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/9XSCOyTZ3g0qo0LVCkcxxzT8JwT.jpg" },
  { id: { provider: "tmdb", value: "1374290" }, tmdb_id: "1374290", title: "Borbaad", media_type: "movie", year: "2025", rating: "7.0", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/jpvptCCkoF85hZL3xd6olSAg8qc.jpg" },
  { id: { provider: "tmdb", value: "1219527" }, tmdb_id: "1219527", title: "Kajolrekha", media_type: "movie", year: "2024", rating: "8.3", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/sFlQlnkq1KbbmU6NbRj1SdZdCfW.jpg" },
  { id: { provider: "tmdb", value: "1542995" }, tmdb_id: "1542995", title: "Bonolota Express", media_type: "movie", year: "2026", rating: "8.5", tag: "BD Movie", poster_url: "https://image.tmdb.org/t/p/w500/h6nITbbSobZ0EwU6Dcw6LGZOZYA.jpg" },
  { id: { provider: "tmdb", value: "241223" }, tmdb_id: "241223", title: "Mobaroknama", media_type: "series", year: "2023", rating: "9.0", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/6JA13pjGD5pI8tAnmmkSHhoFQX0.jpg" },
  { id: { provider: "tmdb", value: "89324" }, tmdb_id: "89324", title: "Dhaka Metro", media_type: "series", year: "2019", rating: "8.0", tag: "BD Series", poster_url: "https://image.tmdb.org/t/p/w500/zTyzzA34xcGR4NizNyrFVrYKb0U.jpg" }
];

const WEST_BENGAL_CURATED_CATALOG = [
  { id: { provider: "tmdb", value: "1257622" }, tmdb_id: "1257622", title: "Bohurupi", media_type: "movie", year: "2024", rating: "7.5", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/aHLUTNxGZq2eALjdsw1u2EwumAy.jpg" },
  { id: { provider: "tmdb", value: "1153230" }, tmdb_id: "1153230", title: "Khadaan", media_type: "movie", year: "2024", rating: "6.5", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/lP6cxFBUVbf3YR2ems4GDllUXaN.jpg" },
  { id: { provider: "tmdb", value: "1126365" }, tmdb_id: "1126365", title: "Tekka", media_type: "movie", year: "2024", rating: "5.2", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/4ds4KBjx6AREHoNoE3NxroFUZWX.jpg" },
  { id: { provider: "tmdb", value: "1105795" }, tmdb_id: "1105795", title: "Dawshom Awbotaar", media_type: "movie", year: "2023", rating: "6.2", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/i8OfM0YRzUhNjEusvoK2PaCOls4.jpg" },
  { id: { provider: "tmdb", value: "1068501" }, tmdb_id: "1068501", title: "Pradhan", media_type: "movie", year: "2023", rating: "5.0", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/6yCCMXpr1gkIIZkdOqJ1f9pQYNs.jpg" },
  { id: { provider: "tmdb", value: "1061279" }, tmdb_id: "1061279", title: "Projapoti", media_type: "movie", year: "2023", rating: "7.5", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/5ktpA3v3r9MrF4JiZhU6TObarLa.jpg" },
  { id: { provider: "tmdb", value: "717917" }, tmdb_id: "717917", title: "Tonic", media_type: "movie", year: "2021", rating: "7.3", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/uzYStMqlqOBjLKUz5LM67sinban.jpg" },
  { id: { provider: "tmdb", value: "400655" }, tmdb_id: "400655", title: "Belaseshe", media_type: "movie", year: "2015", rating: "6.9", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/9Vk11czZi8TUim4bOyxZIPgPByK.jpg" },
  { id: { provider: "tmdb", value: "90843" }, tmdb_id: "90843", title: "Baishe Srabon", media_type: "movie", year: "2011", rating: "7.4", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/l01wF0ImU8I2Mr1lb5zODooqnht.jpg" },
  { id: { provider: "tmdb", value: "596690" }, tmdb_id: "596690", title: "Vinci Da", media_type: "movie", year: "2019", rating: "7.0", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/tzH5hX5WWaniUroRtyvTux87RfM.jpg" },
  { id: { provider: "tmdb", value: "532309" }, tmdb_id: "532309", title: "Haami", media_type: "movie", year: "2018", rating: "6.9", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/dyZ6SSV8F7yQxEiYCk2QSgzLIXI.jpg" },
  { id: { provider: "tmdb", value: "490229" }, tmdb_id: "490229", title: "Posto", media_type: "movie", year: "2017", rating: "7.4", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/n04F4JgdBBD6DMXj1gryKKMTphD.jpg" },
  { id: { provider: "tmdb", value: "665671" }, tmdb_id: "665671", title: "Dwitiyo Purush", media_type: "movie", year: "2020", rating: "5.0", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/btD6RnSK5QE0XcI0v1j2H9eUrJD.jpg" },
  { id: { provider: "tmdb", value: "718356" }, tmdb_id: "718356", title: "Belashuru", media_type: "movie", year: "2022", rating: "5.7", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/aDcCoWCzjUtBjA4h6x9D3TI961Q.jpg" },
  { id: { provider: "tmdb", value: "1094073" }, tmdb_id: "1094073", title: "Raktabeej", media_type: "movie", year: "2023", rating: "4.0", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/pZTeEjNwG57KCil9pkyQQCbRaPq.jpg" },
  { id: { provider: "tmdb", value: "949024" }, tmdb_id: "949024", title: "Fatafati", media_type: "movie", year: "2023", rating: "4.3", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/boUwVljEdNJxIqn2gnO4d5BkUHE.jpg" },
  { id: { provider: "tmdb", value: "1003038" }, tmdb_id: "1003038", title: "Bagha Jatin", media_type: "movie", year: "2023", rating: "6.0", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/jH2IygCbXOBeBf6vCMhT355ckAv.jpg" },
  { id: { provider: "tmdb", value: "302632" }, tmdb_id: "302632", title: "Chotushkone", media_type: "movie", year: "2014", rating: "7.4", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/6NhorrHcB3GYDqgYiXQmDDQnZtu.jpg" },
  { id: { provider: "tmdb", value: "167558" }, tmdb_id: "167558", title: "Autograph", media_type: "movie", year: "2010", rating: "8.1", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/zSf33ViXQsfsSCTz8QzSwcQIp2E.jpg" },
  { id: { provider: "tmdb", value: "718099" }, tmdb_id: "718099", title: "Kishmish", media_type: "movie", year: "2022", rating: "5.5", tag: "WB Movie", poster_url: "https://image.tmdb.org/t/p/w500/k05Xg8ib12GfxF29EYToakG4Sgc.jpg" },
  { id: { provider: "tmdb", value: "5801" }, tmdb_id: "5801", title: "Pather Panchali", media_type: "movie", year: "1955", rating: "7.8", tag: "WB Classic", poster_url: "https://image.tmdb.org/t/p/w500/frZj5djlU9hFEjMcL21RJZVuG5O.jpg" },
  { id: { provider: "tmdb", value: "164990" }, tmdb_id: "164990", title: "The Golden Fortress (Sonar Kella)", media_type: "movie", year: "1974", rating: "7.7", tag: "WB Classic", poster_url: "https://image.tmdb.org/t/p/w500/8OP0YahUZTyJV6OuSm17QgCWcKp.jpg" },
  { id: { provider: "tmdb", value: "85930" }, tmdb_id: "85930", title: "Eken Babu", media_type: "series", year: "2018", rating: "5.8", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/8YMtqgIEDtk55vNqBEFSgsFgX1d.jpg" },
  { id: { provider: "tmdb", value: "231415" }, tmdb_id: "231415", title: "Nikhoj", media_type: "series", year: "2023", rating: "6.4", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/sY0TIAAB61YRVMtg67jHpndfTE5.jpg" },
  { id: { provider: "tmdb", value: "196996" }, tmdb_id: "196996", title: "Srikanto", media_type: "series", year: "2022", rating: "5.8", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/4Cf78yRqOxGCS7wUkv9toFuhhy0.jpg" },
  { id: { provider: "tmdb", value: "75964" }, tmdb_id: "75964", title: "Byomkesh", media_type: "series", year: "2017", rating: "6.5", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/aFQKRML4ttKLTRXbZbtEsOq5qcX.jpg" },
  { id: { provider: "tmdb", value: "250767" }, tmdb_id: "250767", title: "Bojhena Se Bojhena", media_type: "series", year: "2013", rating: "8.2", tag: "WB Series", poster_url: "https://image.tmdb.org/t/p/w500/aRa7vtDFeoTlvbb8wZEIvIo9BLm.jpg" },
  { id: { provider: "tmdb", value: "221837" }, tmdb_id: "221837", title: "Indubala Bhaater Hotel", media_type: "series", year: "2023", rating: "7.5", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/uIi4LyfbJuI90yKkm5M1HxNajN5.jpg" },
  { id: { provider: "tmdb", value: "232136" }, tmdb_id: "232136", title: "Abar Proloy", media_type: "series", year: "2023", rating: "7.0", tag: "WB Series", poster_url: "https://image.tmdb.org/t/p/w500/duDumAnTIL9S9SPE37DPJS3isBb.jpg" },
  { id: { provider: "tmdb", value: "153871" }, tmdb_id: "153871", title: "Gora", media_type: "series", year: "2022", rating: "7.8", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/9IPVD7PafCMe3vENBjOUt5EvjKE.jpg" },
  { id: { provider: "tmdb", value: "138247" }, tmdb_id: "138247", title: "Mandaar", media_type: "series", year: "2021", rating: "7.6", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/4Bug1HjgPQwFPVhngIJw4SBGqvq.jpg" },
  { id: { provider: "tmdb", value: "115260" }, tmdb_id: "115260", title: "Feluda Pherot - Chhinnomostar Obhishap", media_type: "series", year: "2020", rating: "7.8", tag: "WB Series", poster_url: "https://image.tmdb.org/t/p/w500/1SXvTFbiDlvMidEBMb6Rqm2GB5y.jpg" },
  { id: { provider: "tmdb", value: "131066" }, tmdb_id: "131066", title: "Robindronath Ekhane Kawkhono Khete Aashenni", media_type: "series", year: "2021", rating: "7.0", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/b2zvtwRiqlwgvQf3Ea5xXpTskfq.jpg" },
  { id: { provider: "tmdb", value: "127764" }, tmdb_id: "127764", title: "Mouchaak", media_type: "series", year: "2021", rating: "7.7", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/b7hDMQE5MnC8Chl87xokCqfxoTp.jpg" },
  { id: { provider: "tmdb", value: "231310" }, tmdb_id: "231310", title: "Sharey Showlo", media_type: "series", year: "2023", rating: "7.8", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/keA0gGj78vdogdkqPZUQKTHrD3I.jpg" },
  { id: { provider: "tmdb", value: "214233" }, tmdb_id: "214233", title: "The Bengal Scam: Bima Kando", media_type: "series", year: "2022", rating: "7.0", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/cTAsD2tWYBHTDi78BFI4UDy8F8E.jpg" },
  { id: { provider: "tmdb", value: "217731" }, tmdb_id: "217731", title: "Shikarpur", media_type: "series", year: "2023", rating: "5.7", tag: "WB Series", poster_url: "https://image.tmdb.org/t/p/w500/qmTQCZxK6TAetG2IfYRqlcCKgFq.jpg" },
  { id: { provider: "tmdb", value: "239201" }, tmdb_id: "239201", title: "The Curse of Parnashavari", media_type: "series", year: "2023", rating: "8.0", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/cxp6Xb1COCBN8wpa20L94YOJ8PT.jpg" },
  { id: { provider: "tmdb", value: "96419" }, tmdb_id: "96419", title: "Montu Pilot", media_type: "series", year: "2019", rating: "5.0", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/9aEjjXQmf2t5bgWvs246qHxuznC.jpg" },
  { id: { provider: "tmdb", value: "105271" }, tmdb_id: "105271", title: "Tansener Tanpura", media_type: "series", year: "2020", rating: "5.5", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/4ptSwBgJVTFCdyl2yJxwANCKzZP.jpg" },
  { id: { provider: "tmdb", value: "211136" }, tmdb_id: "211136", title: "Bodhon", media_type: "series", year: "2022", rating: "6.5", tag: "Hoichoi", poster_url: "https://image.tmdb.org/t/p/w500/3BmEvxjf61VTyC0cWYCB0Ep6Zam.jpg" }
];

const HINDI_SERIES_CURATED_SHOWS = [
  { id: { provider: "tmdb", value: "84105" }, tmdb_id: "84105", title: "Mirzapur", media_type: "series", year: "2018", rating: "8.0", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/qpXfFi4lWkuHdThFkPWtUmU1OWc.jpg" },
  { id: { provider: "tmdb", value: "101352" }, tmdb_id: "101352", title: "Panchayat", media_type: "series", year: "2020", rating: "8.2", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/88SrKf1qnkhiCUp4HYkETyWPuoy.jpg" },
  { id: { provider: "tmdb", value: "93352" }, tmdb_id: "93352", title: "The Family Man", media_type: "series", year: "2019", rating: "7.7", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/tE1NUJqw9gV6AVjQ1GTK78LbWJ9.jpg" },
  { id: { provider: "tmdb", value: "100612" }, tmdb_id: "100612", title: "Special Ops", media_type: "series", year: "2020", rating: "8.2", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/Alt3SumKnwARDJTUnkEKQrttSBd.jpg" },
  { id: { provider: "tmdb", value: "111188" }, tmdb_id: "111188", title: "Scam 1992: The Harshad Mehta Story", media_type: "series", year: "2020", rating: "8.3", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/cBVPwBSVNSVtQocQfyHPFqoIohj.jpg" },
  { id: { provider: "tmdb", value: "132117" }, tmdb_id: "132117", title: "Farzi", media_type: "series", year: "2023", rating: "7.8", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/cTS86RwEBIDgCgUmjWQTSoPsK6p.jpg" },
  { id: { provider: "tmdb", value: "100911" }, tmdb_id: "100911", title: "Asur", media_type: "series", year: "2020", rating: "7.8", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/aw8W6JCrE3zsQexfvsu4cDjb1ub.jpg" },
  { id: { provider: "tmdb", value: "103051" }, tmdb_id: "103051", title: "Paatal Lok", media_type: "series", year: "2020", rating: "7.5", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/8Hcq3HoJE4shH7BWkp9UNSFCE3O.jpg" },
  { id: { provider: "tmdb", value: "79352" }, tmdb_id: "79352", title: "Sacred Games", media_type: "series", year: "2018", rating: "7.8", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/uEbNtFbK4At9WBDGap23lt1qO9n.jpg" },
  { id: { provider: "tmdb", value: "87508" }, tmdb_id: "87508", title: "Delhi Crime", media_type: "series", year: "2019", rating: "7.7", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/xkpkTj6KGsjSaet0VQaq0aTn31D.jpg" },
  { id: { provider: "tmdb", value: "89113" }, tmdb_id: "89113", title: "Kota Factory", media_type: "series", year: "2019", rating: "8.1", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/fMBookmwL6HjIgIVTjQ6EMr3pCH.jpg" },
  { id: { provider: "tmdb", value: "90966" }, tmdb_id: "90966", title: "Gullak", media_type: "series", year: "2019", rating: "7.8", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/arn3mvRYSrEqO7vaKbH8QxM8EEK.jpg" },
  { id: { provider: "tmdb", value: "104913" }, tmdb_id: "104913", title: "Aarya", media_type: "series", year: "2020", rating: "7.3", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/iOHVrpLgwFwqGI2jZQgVGgdIczT.jpg" },
  { id: { provider: "tmdb", value: "88177" }, tmdb_id: "88177", title: "Criminal Justice", media_type: "series", year: "2019", rating: "7.7", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/eac9ylXW2mazqOI5L50uY9Rvmxr.jpg" },
  { id: { provider: "tmdb", value: "126098" }, tmdb_id: "126098", title: "Maharani", media_type: "series", year: "2021", rating: "6.7", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/iS6MvQoNsrEJfmCn9XoauuRAvWH.jpg" },
  { id: { provider: "tmdb", value: "138211" }, tmdb_id: "138211", title: "Rocket Boys", media_type: "series", year: "2022", rating: "8.4", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/oCE0UGhIy7VdRV2mZOOCPRlLEoa.jpg" },
  { id: { provider: "tmdb", value: "124411" }, tmdb_id: "124411", title: "Aspirants", media_type: "series", year: "2021", rating: "7.8", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/lG8wK40jH4EX6dbVFI1fzw2E96N.jpg" },
  { id: { provider: "tmdb", value: "15226" }, tmdb_id: "15226", title: "C.I.D.", media_type: "series", year: "1998", rating: "5.4", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/3UymnlLfLMKxG8OcFhSnAlnhQfZ.jpg" },
  { id: { provider: "tmdb", value: "8630" }, tmdb_id: "8630", title: "Taarak Mehta Ka Ooltah Chashmah", media_type: "series", year: "2008", rating: "6.4", tag: "Hindi Series", poster_url: "https://image.tmdb.org/t/p/w500/3p9EtiZJKV5L8CBYjjL2b4T8cWP.jpg" }
];

async function fetchTmdbDiscoverPlatform({ platform, displayName, tag, queries, curated = [], page, params }) {
  const mediaType = (params.media_type || "all").toLowerCase();
  const responses = await Promise.all(
    queries.map(async (q) => {
      try {
        const res = await fetchTmdbJson(q.path);
        return { type: q.type, data: res.ok ? res.data : null };
      } catch {
        return { type: q.type, data: null };
      }
    })
  );

  const buckets = responses.map(r => (r.data?.results || []).map(it => mapTmdbDiscoverItem(it, r.type, tag)).filter(Boolean));
  const seen = new Set();
  const items = [];

  if (page === 1 && params.sort_by !== "rating") {
    for (const entry of curated) {
      if (mediaType === "movie" && entry.media_type !== "movie") continue;
      if ((mediaType === "tv" || mediaType === "series") && entry.media_type !== "series") continue;
      const canon = getCanonical(entry.title);
      if (canon && !seen.has(canon)) {
        seen.add(canon);
        items.push(entry);
      }
    }
  }

  const maxLen = Math.max(0, ...buckets.map(b => b.length));
  for (let i = 0; i < maxLen && items.length < 30; i++) {
    for (const b of buckets) {
      const it = b[i];
      if (!it) continue;
      if (mediaType === "movie" && it.media_type !== "movie") continue;
      if ((mediaType === "tv" || mediaType === "series") && it.media_type !== "series") continue;
      const canon = getCanonical(it.title);
      if (!canon || seen.has(canon)) continue;
      seen.add(canon);
      items.push(it);
      if (items.length >= 30) break;
    }
  }

  const totalResults = responses.reduce((acc, r) => Math.max(acc, r.data?.total_results || 0), 0) || items.length;
  const totalPages = Math.min(50, Math.max(1, Math.ceil(totalResults / 20)));

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=180, s-maxage=600, stale-while-revalidate=1800",
    },
    body: JSON.stringify({
      platform,
      display_name: displayName,
      page,
      total_pages: totalPages,
      total_results: totalResults,
      items,
    }),
  };
}

async function handleJioHotstarPlatform(page, params) {
  const mediaType = (params.media_type || "all").toLowerCase();
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=50"
    : params.sort_by === "date"
      ? "first_air_date.desc"
      : "popularity.desc";
  const movieSortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=50"
    : params.sort_by === "date"
      ? "primary_release_date.desc"
      : "popularity.desc";

  // TMDB official Watch Provider ID 2336 = JioHotstar (India)
  const queries = [];
  if (mediaType === "movie") {
    queries.push({ type: "movie", path: `/discover/movie?watch_region=IN&with_watch_providers=2336&with_origin_country=IN&sort_by=${movieSortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?watch_region=IN&with_watch_providers=2336&sort_by=${movieSortMode}&page=${page}` });
  } else if (mediaType === "tv" || mediaType === "series") {
    queries.push({ type: "series", path: `/discover/tv?watch_region=IN&with_watch_providers=2336&with_origin_country=IN&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?watch_region=IN&with_watch_providers=2336&sort_by=${sortMode}&page=${page}` });
  } else {
    queries.push({ type: "series", path: `/discover/tv?watch_region=IN&with_watch_providers=2336&with_origin_country=IN&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?watch_region=IN&with_watch_providers=2336&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?watch_region=IN&with_watch_providers=2336&with_origin_country=IN&sort_by=${movieSortMode}&page=${page}` });
  }

  return fetchTmdbDiscoverPlatform({
    platform: "jiohotstar",
    displayName: "JioHotstar Streaming & Shows",
    tag: "JioHotstar",
    queries,
    curated: JIOHOTSTAR_CURATED_SHOWS,
    page,
    params,
  });
}

async function handleUlluPlatform(page, params) {
  const mediaType = (params.media_type || "all").toLowerCase();
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=5"
    : params.sort_by === "date"
      ? "first_air_date.desc"
      : "popularity.desc";
  const movieSortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=5"
    : params.sort_by === "date"
      ? "primary_release_date.desc"
      : "popularity.desc";

  // TMDB Network ID 2902 = ullu, Company ID 134066 = Ullu (India)
  const queries = [];
  if (mediaType === "movie") {
    queries.push({ type: "movie", path: `/discover/movie?with_companies=134066&sort_by=${movieSortMode}&page=${page}` });
  } else {
    queries.push({ type: "series", path: `/discover/tv?with_networks=2902&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_companies=134066&sort_by=${sortMode}&page=${page}` });
  }

  return fetchTmdbDiscoverPlatform({
    platform: "ullu",
    displayName: "ULLU Web Series",
    tag: "ULLU",
    queries,
    curated: ULLU_CURATED_SHOWS,
    page,
    params,
  });
}

async function handleBangladeshiNatokPlatform(page, params) {
  const mediaType = (params.media_type || "all").toLowerCase();
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=2"
    : params.sort_by === "date"
      ? "first_air_date.desc"
      : "popularity.desc";
  const movieSortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=2"
    : params.sort_by === "date"
      ? "primary_release_date.desc"
      : "popularity.desc";

  const queries = [];
  if (mediaType === "movie") {
    queries.push({ type: "movie", path: `/discover/movie?with_origin_country=BD&with_original_language=bn&sort_by=${movieSortMode}&page=${page}` });
  } else if (mediaType === "tv" || mediaType === "series") {
    queries.push({ type: "series", path: `/discover/tv?with_origin_country=BD&sort_by=${sortMode}&page=${page}` });
  } else {
    queries.push({ type: "series", path: `/discover/tv?with_origin_country=BD&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_origin_country=BD&with_original_language=bn&sort_by=${movieSortMode}&page=${page}` });
  }

  return fetchTmdbDiscoverPlatform({
    platform: "bd_natok",
    displayName: "Bangladeshi Natok & Telefilms",
    tag: "BD Natok",
    queries,
    curated: BANGLADESHI_NATOK_CATALOG,
    page,
    params,
  });
}

async function handleBangladeshiPlatform(page, params, forceType = null) {
  const mediaType = (forceType || params.media_type || "all").toLowerCase();
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=3"
    : params.sort_by === "date"
      ? "first_air_date.desc"
      : "popularity.desc";
  const movieSortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=5"
    : params.sort_by === "date"
      ? "primary_release_date.desc"
      : "popularity.desc";

  // TMDB Origin Country BD (2,300+ movies & 150+ series) + Chorki Company ID 157210 + Bengali language
  const queries = [];
  if (mediaType === "movie") {
    queries.push({ type: "movie", path: `/discover/movie?with_origin_country=BD&sort_by=${movieSortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_companies=157210&sort_by=${movieSortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_original_language=bn&sort_by=${movieSortMode}&page=${page}` });
  } else if (mediaType === "tv" || mediaType === "series") {
    queries.push({ type: "series", path: `/discover/tv?with_origin_country=BD&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_companies=157210&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_original_language=bn&sort_by=${sortMode}&page=${page}` });
  } else {
    queries.push({ type: "movie", path: `/discover/movie?with_origin_country=BD&sort_by=${movieSortMode}&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_origin_country=BD&sort_by=${sortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_companies=157210&sort_by=${movieSortMode}&page=${page}` });
  }

  return fetchTmdbDiscoverPlatform({
    platform: "bangladeshi",
    displayName: mediaType === "tv" || mediaType === "series"
      ? "Bangladeshi Web Series & Chorki"
      : mediaType === "movie"
        ? "Bangladeshi Movies (Movie BD)"
        : "Bangladeshi Movies & Web Series",
    tag: "Bangla BD",
    queries,
    curated: BANGLADESHI_CURATED_CATALOG,
    page,
    params: forceType ? { ...params, media_type: forceType } : params,
  });
}

async function handleWestBengalPlatform(page, params, forceType = null) {
  const mediaType = (forceType || params.media_type || "all").toLowerCase();
  const todayStr = new Date().toISOString().slice(0, 10);
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=5"
    : params.sort_by === "date"
      ? "first_air_date.desc&vote_count.gte=2"
      : "vote_count.desc";
  const movieSortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=10"
    : params.sort_by === "date"
      ? `primary_release_date.desc&primary_release_date.lte=${todayStr}&vote_count.gte=3`
      : `vote_count.desc&primary_release_date.lte=${todayStr}`;

  // TMDB Indian Bengali cinema (1,590+ West Bengal films + 380+ Hoichoi/Kolkata series)
  const queries = [];
  if (mediaType === "movie") {
    queries.push({ type: "movie", path: `/discover/movie?with_original_language=bn&with_origin_country=IN&sort_by=${movieSortMode}&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_original_language=bn&with_origin_country=IN&primary_release_date.gte=2018-01-01&primary_release_date.lte=${todayStr}&vote_count.gte=3&sort_by=popularity.desc&page=${page}` });
  } else if (mediaType === "tv" || mediaType === "series") {
    queries.push({ type: "series", path: `/discover/tv?with_original_language=bn&with_origin_country=IN&sort_by=popularity.desc&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_networks=3591&sort_by=popularity.desc&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_original_language=bn&with_origin_country=IN&sort_by=${sortMode}&page=${page}` });
  } else {
    queries.push({ type: "series", path: `/discover/tv?with_original_language=bn&with_origin_country=IN&sort_by=popularity.desc&page=${page}` });
    queries.push({ type: "series", path: `/discover/tv?with_networks=3591&sort_by=popularity.desc&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_original_language=bn&with_origin_country=IN&primary_release_date.gte=2018-01-01&primary_release_date.lte=${todayStr}&vote_count.gte=3&sort_by=popularity.desc&page=${page}` });
    queries.push({ type: "movie", path: `/discover/movie?with_original_language=bn&with_origin_country=IN&sort_by=${movieSortMode}&page=${page}` });
  }

  return fetchTmdbDiscoverPlatform({
    platform: forceType === "series" ? "wb_series" : "westbengal",
    displayName: mediaType === "tv" || mediaType === "series"
      ? "West Bengal Web Series & Hoichoi"
      : mediaType === "movie"
        ? "West Bengal Movies (Kolkata Cinema)"
        : "West Bengal & Kolkata Cinema",
    tag: mediaType === "tv" || mediaType === "series" ? "Hoichoi / WB" : "WB Movie",
    queries,
    curated: WEST_BENGAL_CURATED_CATALOG,
    page,
    params: forceType ? { ...params, media_type: forceType } : params,
  });
}

async function handleHindiSeriesPlatform(page, params) {
  const mediaType = (params.media_type || "series").toLowerCase();
  const sortMode = params.sort_by === "rating"
    ? "vote_average.desc&vote_count.gte=15"
    : params.sort_by === "date"
      ? "first_air_date.desc"
      : "popularity.desc";

  const queries = [
    { type: "series", path: `/discover/tv?with_original_language=hi&with_origin_country=IN&sort_by=${sortMode}&page=${page}` },
    { type: "series", path: `/discover/tv?with_original_language=hi&with_origin_country=IN&vote_count.gte=20&sort_by=vote_count.desc&page=${page}` },
    { type: "series", path: `/discover/tv?watch_region=IN&with_watch_providers=8|119|232|237|2336&with_origin_country=IN&sort_by=${sortMode}&page=${page}` },
  ];

  return fetchTmdbDiscoverPlatform({
    platform: "hindi_series",
    displayName: "Hindi Web Series & Indian TV Shows",
    tag: "Hindi Series",
    queries,
    curated: HINDI_SERIES_CURATED_SHOWS,
    page,
    params: { ...params, media_type: mediaType === "movie" ? "movie" : "series" },
  });
}

async function handlePlatformContent(params) {
  const rawName = (params.name || "netflix").toLowerCase().replace(/[\s-]/g, "_");
  const page = Math.max(1, parseInt(params.page || "1", 10));
  const pageIdx = page - 1;

  if (["jiohotstar", "jio_hotstar", "jiocinema", "jio", "hotstar"].includes(rawName)) {
    return handleJioHotstarPlatform(page, params);
  }
  if (["hindi_series", "hindiseries", "indian_hindi_series", "bollywood_series"].includes(rawName)) {
    return handleHindiSeriesPlatform(page, params);
  }
  if (["bd_natok", "bdnatok", "bangladeshi_natok", "bangla_natok", "natok"].includes(rawName)) {
    return handleBangladeshiNatokPlatform(page, params);
  }
  if (["bangladeshi", "bangladesh", "bd", "moviebd", "movie_bd", "bangla", "bangla_movies", "bd_movies", "bdmovies", "chorki", "bongo", "bioscope", "dhallywood"].includes(rawName)) {
    return handleBangladeshiPlatform(page, params);
  }
  if (["bd_series", "bdseries", "bangladeshi_series"].includes(rawName)) {
    return handleBangladeshiPlatform(page, params, "series");
  }
  if (["westbengal", "west_bengal", "wb", "wb_movies", "wbmovies", "kolkata", "tollywood_bengali", "svf", "hoichoi"].includes(rawName)) {
    return handleWestBengalPlatform(page, params, rawName === "hoichoi" ? (params.media_type || "series") : undefined);
  }
  if (["wb_series", "wbseries", "west_bengal_series"].includes(rawName)) {
    return handleWestBengalPlatform(page, params, "series");
  }
  if (["ullu", "ullu_series", "ullu_webseries"].includes(rawName)) {
    return handleUlluPlatform(page, params);
  }

  // Delegate multi-language queries to dedicated language handler
  const languageAliases = [
    "hindi", "japanese", "korean", "spanish", "french", "tamil", "telugu", "tamil_telugu",
    "bengali", "german", "italian", "arabic", "turkish", "chinese", "russian", "tagalog",
    "filipino", "portuguese"
  ];
  if (languageAliases.includes(rawName)) {
    return handleLanguageContent({ ...params, lang: rawName });
  }

  let displayName;
  let platformKey = rawName;

  switch (rawName) {
    case "netflix":
      displayName = "Netflix Originals";
      break;
    case "prime":
    case "primevideo":
    case "amazon":
      displayName = "Prime Video Exclusives";
      platformKey = "primeVideo";
      break;
    case "disney":
    case "hotstar":
      displayName = "Disney+ Hotstar";
      break;
    case "apple":
    case "appletv":
      displayName = "Apple TV+ Originals";
      platformKey = "appleTV";
      break;
    case "hulu":
      displayName = "Hulu Exclusives";
      break;
    case "zee5":
      displayName = "Zee5 Exclusives";
      break;
    case "viu":
      displayName = "Viu Asian Dramas";
      break;
    case "vivamax":
      displayName = "Vivamax Filipino";
      break;
    case "hoichoi":
      displayName = "Hoichoi Bengali";
      break;
    case "marvel":
      displayName = "Marvel Cinematic Universe";
      break;
    case "dc":
      displayName = "DC Studios Universe";
      break;
    case "anime":
      displayName = "Anime [English Dubbed]";
      break;
    case "kdrama":
      displayName = "Korean K-Drama";
      break;
    case "bollywood":
      displayName = "Bollywood Blockbusters";
      break;
    case "hollywood":
      displayName = "Hollywood Hits";
      break;
    case "boxoffice":
      displayName = "Top All-Time Box Office";
      break;
    default:
      displayName = `${params.name} Titles`;
  }

  const isUniverse = ["marvel", "dc", "anime", "kdrama", "bollywood", "hollywood", "boxoffice"].includes(platformKey);
  const upstreamPages = isUniverse
    ? [pageIdx * 2, pageIdx * 2 + 1]
    : [pageIdx * 3, pageIdx * 3 + 1, pageIdx * 3 + 2];

  const pageJsons = await Promise.all(
    upstreamPages.map(async (p) => {
      const url = getPlatformUrl(platformKey, p, params);
      try {
        const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    })
  );

  const validJsons = pageJsons.filter(Boolean);
  if (validJsons.length === 0) {
    return {
      statusCode: 502,
      headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
      body: JSON.stringify({ error: "Failed to fetch platform items" }),
    };
  }

  const first = validJsons[0];
  const rawTotal = first.pager?.total_results || first.total_results || 300;
  const totalResults = isUniverse ? rawTotal : Math.max(30, Math.floor(rawTotal * 0.45));
  const totalPages = Math.max(1, Math.ceil(totalResults / 30));

  const rawResults = validJsons.flatMap((j) => j.results || []);
  const seenCanonical = new Set();
  const items = [];

  for (const raw of rawResults) {
    if (!raw || !raw.id || !raw.title) continue;
    const canon = getCanonical(raw.title);
    if (!canon || seenCanonical.has(canon)) continue;
    seenCanonical.add(canon);
    const mapped = mapItem(raw);
    if (mapped) {
      items.push(mapped);
      if (items.length >= 30) break;
    }
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600"
    },
    body: JSON.stringify({
      platform: platformKey,
      display_name: displayName,
      page,
      total_pages: totalPages,
      total_results: totalResults,
      items,
    }),
  };
}

async function handleLanguages() {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600"
    },
    body: JSON.stringify(LANGUAGES),
  };
}

const languageCache = {};
const languageCacheTime = {};

async function handleLanguageContent(params) {
  const rawLang = (params.lang || params.name || "hindi").toLowerCase().replace(/[\s-]/g, "_");
  const mediaType = (params.media_type || "all").toLowerCase();
  const isSeriesFilter = mediaType === "series" || mediaType === "tv";
  const isMovieFilter = mediaType === "movie";
  const page = Math.max(1, parseInt(params.page || "1", 10));
  const pageIdx = page - 1;

  // Normalize aliases
  let langKey = rawLang;
  if (langKey === "bollywood") langKey = "hindi";
  if (langKey === "anime") langKey = "japanese";
  if (langKey === "kdrama") langKey = "korean";
  if (langKey === "hollywood" || langKey === "boxoffice") langKey = "english";
  if (langKey === "tamil" || langKey === "telugu") langKey = "tamil_telugu";
  if (langKey === "filipino") langKey = "tagalog";

  const langInfo = LANGUAGES.find(l => l.key === langKey) || {
    key: langKey,
    name: `${langKey.toUpperCase()} Cinema`,
    flag: "🌍",
    color: "#3b82f6"
  };

  const cacheKey = `${langKey}_${mediaType}_p${page}`;
  if (languageCache[cacheKey] && (Date.now() - (languageCacheTime[cacheKey] || 0) < 15 * 60 * 1000)) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=120, s-maxage=300"
      },
      body: JSON.stringify(languageCache[cacheKey]),
    };
  }

  // 1. Check if language has an upstream platform channel or trending ID
  let upstreamUrl = null;
  if (langKey === "hindi") upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=zee5&items_per_page=30${isSeriesFilter ? "&type=2" : isMovieFilter ? "&type=1" : ""}`;
  else if (langKey === "japanese") upstreamUrl = `https://api2.imdb3.shop/api/tranding?id=30&items_per_page=18&page=${pageIdx}`;
  else if (langKey === "korean") upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=viu&items_per_page=30${isSeriesFilter ? "&type=2" : isMovieFilter ? "&type=1" : ""}`;
  else if (langKey === "english") upstreamUrl = `https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=${pageIdx}`;
  else if (langKey === "bengali") upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=hoichoi&items_per_page=30${isSeriesFilter ? "&type=2" : isMovieFilter ? "&type=1" : ""}`;
  else if (langKey === "tagalog") upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=vivamax&items_per_page=30`;
  else if (langKey === "tamil_telugu") upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=zee5&items_per_page=30${isSeriesFilter ? "&type=2" : isMovieFilter ? "&type=1" : ""}`;
  else upstreamUrl = `https://api2.imdb3.shop/api/movies/list/filter?page=${pageIdx}&platform=netflix&items_per_page=30`;

  const fetchPromises = [];
  if (langKey === "hindi") {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (page === 1 && !isMovieFilter) {
      fetchPromises.push(Promise.resolve(HINDI_SERIES_CURATED_SHOWS));
    }
    if (!isMovieFilter) {
      fetchPromises.push(
        fetchTmdbJson(`/discover/tv?with_original_language=hi&with_origin_country=IN&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "series", "Hindi Series")).filter(Boolean) : []))
          .catch(() => []),
        fetchTmdbJson(`/discover/tv?with_original_language=hi&with_origin_country=IN&vote_count.gte=20&sort_by=vote_count.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "series", "Hindi Series")).filter(Boolean) : []))
          .catch(() => [])
      );
    }
    if (!isSeriesFilter) {
      fetchPromises.push(
        fetchTmdbJson(`/discover/movie?with_original_language=hi&with_origin_country=IN&primary_release_date.lte=${todayStr}&vote_count.gte=15&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "movie", "Hindi")).filter(Boolean) : []))
          .catch(() => [])
      );
    }
  } else if (langKey === "bengali") {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (page === 1 && !isMovieFilter) {
      fetchPromises.push(
        Promise.resolve([
          ...WEST_BENGAL_CURATED_CATALOG.filter(x => x.media_type === "series"),
          ...BANGLADESHI_CURATED_CATALOG.filter(x => x.media_type === "series"),
        ])
      );
    }
    if (!isMovieFilter) {
      fetchPromises.push(
        fetchTmdbJson(`/discover/tv?with_origin_country=IN&with_original_language=bn&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "series", "WB Series")).filter(Boolean) : []))
          .catch(() => []),
        fetchTmdbJson(`/discover/tv?with_networks=3591&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "series", "Hoichoi")).filter(Boolean) : []))
          .catch(() => []),
        fetchTmdbJson(`/discover/tv?with_origin_country=BD&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "series", "BD Series")).filter(Boolean) : []))
          .catch(() => [])
      );
    }
    if (!isSeriesFilter) {
      fetchPromises.push(
        fetchTmdbJson(`/discover/movie?with_original_language=bn&with_origin_country=IN&primary_release_date.lte=${todayStr}&vote_count.gte=5&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "movie", "WB Movie")).filter(Boolean) : []))
          .catch(() => []),
        fetchTmdbJson(`/discover/movie?with_origin_country=BD&sort_by=popularity.desc&page=${page}`)
          .then(r => (r.ok && r.data?.results ? r.data.results.map(x => mapTmdbDiscoverItem(x, "movie", "BD Movie")).filter(Boolean) : []))
          .catch(() => [])
      );
    }
  }
  if (upstreamUrl) {
    fetchPromises.push(
      fetch(upstreamUrl, { headers: { "User-Agent": USER_AGENT } })
        .then(r => r.json())
        .then(j => (j.results || []).map(mapItem).filter(Boolean))
        .catch(() => [])
    );
  }

  // 2. Resolve curated seed movies for this language
  const seeds = LANGUAGE_SEEDS[langKey] || [];
  const startIdx = pageIdx * 10;
  const pageSeeds = seeds.slice(startIdx, startIdx + 12);

  for (const seed of pageSeeds) {
    fetchPromises.push(
      fetch(`https://api2.imdb4.shop/suggest.php?q=${encodeURIComponent(seed.toLowerCase())}&p=1`, { headers: { "User-Agent": USER_AGENT } })
        .then(r => r.json())
        .then(j => (j.results || []).map(mapItem).filter(Boolean))
        .catch(() => [])
    );
  }

  const results = await Promise.all(fetchPromises);
  const seen = new Set();
  const items = [];

  const maxBucketLen = Math.max(0, ...results.map(l => (l || []).length));
  for (let idx = 0; idx < maxBucketLen; idx++) {
    for (const list of results) {
      const item = (list || [])[idx];
      if (!item || !item.id || !item.title) continue;
      if (isMovieFilter && item.media_type !== "movie") continue;
      if (isSeriesFilter && item.media_type !== "series") continue;
      const canon = getCanonical(item.title);
      if (!canon || seen.has(canon)) continue;
      seen.add(canon);
      items.push(item);
    }
  }

  const payload = {
    platform: langKey,
    language: langKey,
    display_name: langInfo.name,
    flag: langInfo.flag,
    color: langInfo.color,
    page,
    total_pages: Math.max(5, Math.ceil((seeds.length + 30) / 12)),
    total_results: (seeds.length + 50),
    items,
  };

  languageCache[cacheKey] = payload;
  languageCacheTime[cacheKey] = Date.now();

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=120, s-maxage=300"
    },
    body: JSON.stringify(payload),
  };
}

let browseCache = null;
let browseCacheTime = 0;
const BROWSE_CACHE_TTL = 15 * 60 * 1000; // 15 minutes in-memory cache

async function handleBrowse() {
  if (browseCache && (Date.now() - browseCacheTime < BROWSE_CACHE_TTL)) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=1800"
      },
      body: JSON.stringify(browseCache),
    };
  }

  const [
    tre0, tre1,
    net0, net1,
    pri0, pri1,
    dis0, dis1,
    mov0, mov1,
    ser0, ser1
  ] = await Promise.all([
    fetch("https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=0", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=1", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=0&platform=netflix&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=1&platform=netflix&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=0&platform=primeVideo&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=1&platform=primeVideo&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=0&platform=disney&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=1&platform=disney&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=0&type=1&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=1&type=1&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=0&type=2&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
    fetch("https://api2.imdb3.shop/api/movies/list/filter?page=1&type=2&items_per_page=30", { headers: { "User-Agent": USER_AGENT } }).then(r => r.json()).catch(() => ({})),
  ]);

  // Hero slides setup
  const heroSeen = new Set();
  const heroSlides = [];
  const treFlattened = [tre0, tre1].flatMap(r => r?.results || []);
  for (const raw of treFlattened) {
    if (!raw || !raw.id || !raw.title) continue;
    const canon = getCanonical(raw.title);
    if (!canon || heroSeen.has(canon)) continue;
    heroSeen.add(canon);
    const mapped = mapItem(raw);
    if (mapped) {
      heroSlides.push(mapped);
      if (heroSlides.length >= 5) break;
    }
  }
  const hero = heroSlides[0] || null;

  // Deduplicate within each section while avoiding duplicates of the featured hero slide
  function pickUnique(rawLists, maxCount = 14) {
    const list = [];
    const sectionSeen = new Set(hero ? [getCanonical(hero.title)] : []);
    const flattened = rawLists.flatMap(r => r?.results || []);
    for (const raw of flattened) {
      if (!raw || !raw.id || !raw.title) continue;
      const canon = getCanonical(raw.title);
      if (!canon || sectionSeen.has(canon)) continue;
      sectionSeen.add(canon);
      const mapped = mapItem(raw);
      if (mapped) {
        list.push(mapped);
        if (list.length >= maxCount) break;
      }
    }
    return list;
  }

  // 1. Trending Now: 14 trending blockbusters across all networks
  const trending = pickUnique([tre0, tre1], 14);

  // 3. Netflix Originals: 14 unique titles (zero duplicate with above, no language dub repeats!)
  const netflix = pickUnique([net0, net1], 14);

  // 4. Prime Video Exclusives: 14 unique titles
  const prime = pickUnique([pri0, pri1], 14);

  // 5. Disney+ Hotstar: 14 unique titles
  const disney = pickUnique([dis0, dis1], 14);

  // 6. Popular Movies: 14 real movie titles from type=1 (NOT netflix duplicate!)
  const movies = pickUnique([mov0, mov1], 14);

  // 7. TV Series: blend global series + flagship Hindi & Indian Bengali series
  const globalSeries = pickUnique([ser0, ser1], 14);
  const series = [
    ...HINDI_SERIES_CURATED_SHOWS.slice(0, 6),
    ...WEST_BENGAL_CURATED_CATALOG.filter(x => x.media_type === "series").slice(0, 4),
    ...globalSeries,
  ];

  browseCache = {
    hero,
    hero_slides: heroSlides,
    trending,
    netflix,
    prime,
    disney,
    movies,
    series,
  };
  browseCacheTime = Date.now();

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=1800"
    },
    body: JSON.stringify(browseCache),
  };
}

async function handleHomepage(params) {
  const tab = String(params.tab || "2");
  const page = Math.max(1, parseInt(params.page || "1", 10) || 1);
  const apiPage = page - 1;
  const urls = [];
  if (tab === "1") {
    urls.push(`https://api2.imdb3.shop/api/movies/list/filter?page=${apiPage}&type=1&items_per_page=30`);
  } else if (tab === "3") {
    urls.push(`https://api2.imdb3.shop/api/movies/list/filter?page=${apiPage}&type=2&items_per_page=30`);
  } else {
    urls.push(`https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=${apiPage * 2}`);
    urls.push(`https://api2.imdb3.shop/api/tranding?id=44&items_per_page=18&page=${apiPage * 2 + 1}`);
  }

  let items = [];
  try {
    const pages = await Promise.all(
      urls.map(u => fetch(u, { headers: { "User-Agent": USER_AGENT } }).then(r => (r.ok ? r.json() : {})).catch(() => ({})))
    );
    const seen = new Set();
    for (const json of pages) {
      for (const raw of json.results || []) {
        if (!raw || !raw.id || !raw.title) continue;
        const canon = getCanonical(raw.title);
        if (!canon || seen.has(canon)) continue;
        seen.add(canon);
        const mapped = mapItem(raw);
        if (mapped) items.push(mapped);
      }
    }
  } catch {}

  if (items.length === 0 && browseCache) {
    items = tab === "1" ? (browseCache.movies || []) : tab === "3" ? (browseCache.series || []) : (browseCache.trending || []);
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=180, s-maxage=600"
    },
    body: JSON.stringify({ tab, page, items }),
  };
}

async function resolveMultiLanguageTerms(rawQuery) {
  const q = (rawQuery || "").trim();
  if (!q) return [];
  const terms = [q];
  const normalized = q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  if (normalized && normalized.toLowerCase() !== q.toLowerCase()) {
    terms.push(normalized);
  }
  const hasNonAscii = /[^\u0000-\u007F]/.test(q);
  if (hasNonAscii) {
    try {
      const transUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(q)}`;
      const res = await fetch(transUrl, { headers: { "User-Agent": USER_AGENT } });
      if (res.ok) {
        const json = await res.json();
        const translated = (json[0] || []).map(p => p[0]).join("").trim();
        if (translated && !terms.map(t => t.toLowerCase()).includes(translated.toLowerCase())) {
          terms.push(translated);
        }
      }
    } catch (_) {}
  }
  return terms;
}

async function searchIMDb(query) {
  const norm = (query || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const clean = norm.toLowerCase().replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
  if (!clean) return [];
  const first = clean[0] || "a";
  const url = `https://v3.sg.media-imdb.com/suggestion/${first}/${clean}.json`;
  try {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.d || [])
      .filter(item => item && item.id && (item.qid === "movie" || item.qid === "tvSeries" || item.qid === "tvMiniSeries" || item.q === "feature" || item.qid === "tvMovie"))
      .map(item => ({
        id: { provider: "moviebox", value: item.id },
        title: cleanTitle(item.l || "Untitled"),
        media_type: (item.qid === "tvSeries" || item.qid === "tvMiniSeries") ? "series" : "movie",
        year: String(item.y || "2026"),
        poster_url: item.i?.imageUrl || null,
        season_count: null,
      }));
  } catch {
    return [];
  }
}

async function handleSearch(params) {
  const q = (params.q || "").trim();
  if (!q) {
    return {
      statusCode: 200,
      headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
      body: JSON.stringify([]),
    };
  }

  const terms = await resolveMultiLanguageTerms(q);
  const searchPromises = [];

  for (const term of terms) {
    searchPromises.push(searchIMDb(term));
    searchPromises.push(
      fetch(`https://api2.imdb4.shop/suggest.php?q=${encodeURIComponent(term.toLowerCase())}&p=24`, { headers: { "User-Agent": USER_AGENT } })
        .then(r => r.json())
        .then(j => (j.results || []).map(mapItem).filter(Boolean))
        .catch(() => [])
    );
    searchPromises.push(
      fetchTmdbJson(`/search/multi?query=${encodeURIComponent(term)}&page=1`)
        .then(r => (r.ok && r.data?.results ? r.data.results.filter(x => x && x.poster_path && (x.media_type === "movie" || x.media_type === "tv")).map(x => {
          const mapped = mapTmdbDiscoverItem(x, x.media_type === "tv" ? "series" : "movie", x.media_type === "tv" ? "TV Series" : "Movie");
          if (mapped) {
            mapped._voteCount = Number(x.vote_count || 0);
            mapped._popularity = Number(x.popularity || 0);
          }
          return mapped;
        }).filter(Boolean) : []))
        .catch(() => [])
    );
  }

  const resultsLists = await Promise.all(searchPromises);
  const seen = new Map();
  const items = [];
  const qCanon = getCanonical(q);

  // Deduplicate by title + era (preserving distinct releases like Projapoti 2011 vs 2023) & enrich TMDB IDs
  for (const list of resultsLists) {
    for (const item of list) {
      if (!item || !item.id || !item.title) continue;
      const canon = getCanonical(item.title);
      if (!canon) continue;
      const yr = parseInt(item.year || "0", 10) || 0;
      let matchedExisting = null;
      if (seen.has(canon)) {
        for (const cand of seen.get(canon)) {
          const cYr = parseInt(cand.year || "0", 10) || 0;
          if (!yr || !cYr || Math.abs(yr - cYr) <= 2) {
            matchedExisting = cand;
            break;
          }
        }
      }
      if (matchedExisting) {
        if (!matchedExisting.tmdb_id && item.tmdb_id) matchedExisting.tmdb_id = item.tmdb_id;
        if (!matchedExisting.imdb_id && item.imdb_id) matchedExisting.imdb_id = item.imdb_id;
        if (!matchedExisting.poster_url && item.poster_url) matchedExisting.poster_url = item.poster_url;
        if ((!matchedExisting.imdb_rating || matchedExisting.imdb_rating === "8.0") && item.imdb_rating) {
          matchedExisting.imdb_rating = item.imdb_rating;
        }
        matchedExisting._voteCount = Math.max(matchedExisting._voteCount || 0, item._voteCount || 0);
        matchedExisting._popularity = Math.max(matchedExisting._popularity || 0, item._popularity || 0);
        matchedExisting._hasImdb = matchedExisting._hasImdb || item.id?.provider === "moviebox" || Boolean(item.imdb_id);
        continue;
      }
      item._hasImdb = item.id?.provider === "moviebox" || Boolean(item.imdb_id);
      if (!seen.has(canon)) seen.set(canon, []);
      seen.get(canon).push(item);
      items.push(item);
    }
  }

  // Rank exact title matches & genuinely popular titles first (prevents zero-vote 2025/2026 stubs from beating Stranger Things / Bachelor Point)
  const rankScore = (x) => {
    const vc = x._voteCount || 0;
    const pop = x._popularity || 0;
    const hasCurated = Boolean(BENGALI_TITLE_ALIASES[getCanonical(x.title)]);
    return (hasCurated ? 12 : 0)
      + (x._hasImdb && x.tmdb_id ? 6 : x.tmdb_id ? 2 : 0)
      + (vc >= 100 ? 10 : vc >= 20 ? 7 : vc >= 5 ? 4 : vc >= 1 ? 2 : 0)
      + Math.min(6, Math.floor(Math.log10(pop + 1) * 2.5));
  };
  items.sort((a, b) => {
    const aC = getCanonical(a.title);
    const bC = getCanonical(b.title);
    const aExact = aC === qCanon ? 2 : aC.startsWith(qCanon) ? 1 : 0;
    const bExact = bC === qCanon ? 2 : bC.startsWith(qCanon) ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;
    const diff = rankScore(b) - rankScore(a);
    if (diff !== 0) return diff;
    return (parseInt(b.year || "0", 10) || 0) - (parseInt(a.year || "0", 10) || 0);
  });
  for (const it of items) {
    delete it._voteCount;
    delete it._popularity;
    delete it._hasImdb;
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: JSON.stringify(items),
  };
}

async function handleSuggest(params) {
  const q = (params.q || "").trim();
  if (!q) {
    return {
      statusCode: 200,
      headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
      body: JSON.stringify([]),
    };
  }

  const terms = await resolveMultiLanguageTerms(q);
  const searchPromises = [];

  for (const term of terms) {
    searchPromises.push(searchIMDb(term));
    searchPromises.push(
      fetch(`https://api2.imdb4.shop/suggest.php?q=${encodeURIComponent(term.toLowerCase())}&p=12`, { headers: { "User-Agent": USER_AGENT } })
        .then(r => r.json())
        .catch(() => ({}))
    );
  }

  const results = await Promise.all(searchPromises);
  const seen = new Set();
  const suggestions = [];

  for (let i = 0; i < results.length; i += 2) {
    const imdbItems = results[i] || [];
    const shopJson = results[i + 1] || {};

    for (const item of imdbItems) {
      const canon = getCanonical(item.title);
      if (!canon || seen.has(canon)) continue;
      seen.add(canon);
      suggestions.push(item.title);
      if (suggestions.length >= 10) break;
    }

    for (const raw of (shopJson.results || [])) {
      if (!raw || !raw.title) continue;
      const canon = getCanonical(raw.title);
      if (!canon || seen.has(canon)) continue;
      seen.add(canon);
      suggestions.push(cleanTitle(raw.title));
      if (suggestions.length >= 14) break;
    }
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: JSON.stringify(suggestions),
  };
}

function doesTitleRoughlyMatch(candidateTitle, hintTitle) {
  if (!candidateTitle || !hintTitle) return true;
  const norm = (s) =>
    String(s || "")
      .replace(/\[.*?\]|\(.*?\)|\bSeason\s*\d+(?:\s*-\s*\d+)?|\bS\d+(?:-S?\d+)?\b/gi, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  const c = norm(candidateTitle);
  const h = norm(hintTitle);
  if (!c || !h) return true;
  if (c === h || c.includes(h) || h.includes(c)) return true;
  const cw = new Set(String(candidateTitle).toLowerCase().split(/\W+/).filter(w => w.length > 2));
  const hw = String(hintTitle).toLowerCase().split(/\W+/).filter(w => w.length > 2);
  if (hw.length === 0) return true;
  const overlap = hw.filter(w => cw.has(w)).length;
  return overlap / hw.length >= 0.5;
}

async function handleTmdbDetails(id, params = {}) {
  const explicitTv = params.type === "tv" || params.media_type === "series" || /\bS\d+/i.test(params.title || "");
  const explicitMovie = params.type === "movie" || params.media_type === "movie";
  const preferTv = explicitTv && !explicitMovie;
  const order = preferTv ? ["tv", "movie"] : ["movie", "tv"];
  let mismatchFallback = null;

  for (const kind of order) {
    try {
      const res = await fetchTmdbJson(`/${kind}/${encodeURIComponent(id)}?append_to_response=external_ids,credits`);
      if (!res.ok || !res.data || (!res.data.title && !res.data.name)) continue;
      const d = res.data;
      const isSeries = kind === "tv";
      const title = cleanTitle(d.title || d.name || params.title || "Untitled");
      const year = extractYear(d.release_date || d.first_air_date);
      const imdbId = d.external_ids?.imdb_id || null;
      const posterPath = d.poster_path || d.backdrop_path || null;
      const posterUrl = posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : null;
      const stars = (d.credits?.cast || []).slice(0, 6).map(c => c.name).filter(Boolean).join(", ") || null;
      const crewDir = (d.credits?.crew || []).find(c => c.job === "Director")?.name;
      const creatorDir = (d.created_by || []).map(c => c.name).filter(Boolean).join(", ");
      const director = crewDir || creatorDir || null;
      const genres = (d.genres || []).map(g => g.name).filter(Boolean);
      const rawRuntime = isSeries ? (Array.isArray(d.episode_run_time) ? d.episode_run_time[0] : null) : d.runtime;
      const duration = formatAccurateDuration(rawRuntime, isSeries);
      const rating = typeof d.vote_average === "number" && d.vote_average > 0 ? d.vote_average.toFixed(1) : "8.2";

      let seasons = [];
      if (isSeries) {
        let tvMazeSeasons = imdbId ? await fetchTvMazeSeasons(imdbId) : null;
        if (tvMazeSeasons && tvMazeSeasons.seasons && tvMazeSeasons.seasons.length > 0) {
          seasons = tvMazeSeasons.seasons;
        } else if (tvMazeSeasons && tvMazeSeasons.totalRawCount > 0) {
          seasons = [];
        } else if (Array.isArray(d.seasons) && d.seasons.length > 0) {
          const todayStr = new Date().toISOString().slice(0, 10);
          const lastAir = d.last_episode_to_air || null;
          const nextAir = d.next_episode_to_air || null;
          const nextAirReleased = Boolean(nextAir && isEpisodeReleased(nextAir.air_date, nextAir.name));
          const maxReleasedSeason = Math.max(
            Number(lastAir?.season_number || 0),
            nextAirReleased ? Number(nextAir?.season_number || 0) : 0
          );
          const numbered = d.seasons.filter(s => s && typeof s.season_number === "number" && s.season_number > 0 && (s.episode_count || 0) > 0);
          const listToUse = (numbered.length > 0 ? numbered : d.seasons.filter(s => s && (s.episode_count || 0) > 0))
            .filter(s => {
              const sNum = Number(s.season_number || 0);
              if (maxReleasedSeason > 0 && sNum > maxReleasedSeason) return false;
              if (s.air_date && String(s.air_date).slice(0, 10) > todayStr) return false;
              if (!lastAir && !nextAirReleased && !s.air_date) return false;
              return true;
            });
          seasons = listToUse.map((sObj, idx) => {
            const sNum = (typeof sObj.season_number === "number" && sObj.season_number > 0) ? sObj.season_number : (idx + 1);
            let maxEpForSeason = parseInt(sObj.episode_count, 10) || 8;
            if (maxReleasedSeason > 0 && sNum === maxReleasedSeason) {
              const capEp = Math.max(
                (lastAir?.season_number === sNum ? Number(lastAir.episode_number || 0) : 0),
                (nextAirReleased && nextAir?.season_number === sNum ? Number(nextAir.episode_number || 0) : 0)
              );
              if (capEp > 0) maxEpForSeason = Math.min(maxEpForSeason, capEp);
            }
            const epCount = Math.min(200, Math.max(0, maxEpForSeason));
            const episodes = Array.from({ length: epCount }, (_, i) => ({
              season: sNum,
              number: i + 1,
              episode_number: i + 1,
              title: `Episode ${i + 1}`,
              duration: rawRuntime ? `${rawRuntime} min` : "45 min",
            }));
            return { number: sNum, season_number: sNum, episodes };
          }).filter(s => s.episodes.length > 0);
          seasons.sort((a, b) => a.number - b.number);
        } else {
          const cmMeta = imdbId ? await resolveCinemetaMeta(imdbId, true).catch(() => null) : null;
          const cmSeasons = cmMeta ? buildSeasonsFromVideos(cmMeta.videos) : [];
          seasons = cmSeasons.length > 0 ? cmSeasons : buildDefaultSeasons(Math.max(1, d.number_of_seasons || 1), 10);
        }
      }

      const payload = {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=300, s-maxage=900",
        },
        body: JSON.stringify({
          id: { provider: "tmdb", value: String(d.id) },
          tmdb_id: String(d.id),
          imdb_id: imdbId,
          title,
          media_type: isSeries ? "series" : "movie",
          year,
          description: d.overview || `Stream ${title} (${year}) in high definition with subtitles.`,
          tagline: d.tagline || null,
          imdb_rating: rating,
          director,
          stars,
          prints: null,
          audios: null,
          poster_url: posterUrl,
          duration,
          genres: genres.length > 0 ? genres : (isSeries ? ["TV Series", "Drama"] : ["Movie", "Cinema"]),
          seasons,
          dubs: [],
        }),
      };

      // If caller passed a title hint without explicit type, verify it matches before accepting a colliding ID
      if (!explicitTv && !explicitMovie && params.title && !doesTitleRoughlyMatch(title, params.title)) {
        if (!mismatchFallback) mismatchFallback = payload;
        continue;
      }

      return payload;
    } catch {}
  }

  return mismatchFallback;
}

async function handleDetails(id, params = {}) {
  // 0. If provider is TMDB (numeric ID), fetch authoritative metadata & seasons from TMDB
  if (params.provider === "tmdb" && /^\d+$/.test(String(id))) {
    const tmdbRes = await handleTmdbDetails(id, params);
    if (tmdbRes) return tmdbRes;
  }
  // 1. If ID is an IMDb ID (starts with "tt")
  if (id.startsWith("tt")) {
    try {
      const imdbUrl = `https://v3.sg.media-imdb.com/suggestion/t/${id}.json`;
      const [imdbRes, tvMazeData] = await Promise.all([
        fetch(imdbUrl, { headers: { "User-Agent": USER_AGENT } }).catch(() => null),
        fetchTvMazeSeasons(id),
      ]);

      let item = null;
      if (imdbRes && imdbRes.ok) {
        const json = await imdbRes.json();
        item = (json.d || []).find(x => x.id === id) || (json.d || [])[0] || null;
      }

      const qid = item?.qid || "";
      const isMiniSeries = qid === "tvMiniSeries" || /mini/i.test(item?.q || "");
      const isSeriesHint = Boolean(tvMazeData) || qid === "tvSeries" || qid === "tvMiniSeries" || params.type === "tv" || /series/i.test(item?.q || "");
      const cmMeta = await resolveCinemetaMeta(id, isSeriesHint).catch(() => null);

      if (item || tvMazeData || cmMeta) {
        const isSeries = Boolean(tvMazeData) || cmMeta?.isSeries || isSeriesHint;
        const title = cleanTitle(item?.l || cmMeta?.name || tvMazeData?.show?.name || params.title || "Untitled");
        const year = item?.y ? String(item.y) : extractYear(tvMazeData?.show?.premiered);
        const posterUrl = item?.i?.imageUrl || tvMazeData?.show?.image?.original || tvMazeData?.show?.image?.medium || null;
        const stars = cmMeta?.cast || item?.s || null;
        const director = cmMeta?.director || null;
        const rating = cmMeta?.imdbRating || (tvMazeData?.show?.rating?.average ? String(tvMazeData.show.rating.average) : "8.6");
        const desc = cmMeta?.description || (tvMazeData?.show?.summary
          ? tvMazeData.show.summary.replace(/<[^>]+>/g, "").trim()
          : `Stream ${title} (${year}) in high definition with multi-audio and subtitles.`);
        const genres = (cmMeta?.genres && cmMeta.genres.length > 0)
          ? cmMeta.genres
          : ((tvMazeData?.show?.genres && tvMazeData.show.genres.length > 0)
            ? tvMazeData.show.genres
            : (isSeries ? ["TV Series", "Drama"] : ["Movie", "Cinema"]));

        const rawRuntime = cmMeta?.runtime || tvMazeData?.show?.runtime || tvMazeData?.show?.averageRuntime || null;
        const accurateDuration = formatAccurateDuration(rawRuntime, isSeries);

        let seasons = [];
        if (isSeries) {
          if (tvMazeData && tvMazeData.seasons && tvMazeData.seasons.length > 0) {
            seasons = tvMazeData.seasons;
          } else {
            const cmSeasons = cmMeta ? buildSeasonsFromVideos(cmMeta.videos) : [];
            seasons = cmSeasons.length > 0 ? cmSeasons : buildDefaultSeasons(isMiniSeries ? 1 : 3, 10);
          }
        }

        return {
          statusCode: 200,
          headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
          body: JSON.stringify({
            id: { provider: "moviebox", value: id },
            title,
            media_type: isSeries ? "series" : "movie",
            year,
            description: desc,
            tagline: null,
            imdb_rating: rating,
            director,
            stars,
            prints: null,
            audios: null,
            poster_url: posterUrl,
            duration: accurateDuration,
            genres,
            seasons,
            dubs: [],
          }),
        };
      }
    } catch {}
  }

  // 2. Moviebox numeric ID lookup
  const preferredTypes = (params.type === "tv" || /\bS\d+/i.test(params.title || "")) ? ["tv", "movie"] : ["movie", "tv"];
  for (const mtype of preferredTypes) {
    const url = `https://api2.imdb3.shop/api/${mtype}/${id}`;
    try {
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
      if (res.ok) {
        const json = await res.json();
        const first = json.results?.[0];
        if (first && first.title && (!params.title || doesTitleRoughlyMatch(first.title, params.title))) {
          const validSeasonEntries = Array.isArray(first.season)
            ? first.season.filter(s => (parseInt(s.se || s.season || 0, 10) > 0) && (parseInt(s.ep || s.episodes || 0, 10) > 0))
            : [];
          const hasValidSeasons = validSeasonEntries.length > 0;
          const isSeries = first.media_type === "tv"
            || first.media_type === "series"
            || hasValidSeasons
            || (params.type === "tv" && /\bS\d+/i.test(first.title || ""));
          const title = (first.title || "Untitled").trim();
          const year = extractYear(first.release_date);

          let posterUrl = first.backdrop_path || first.poster_path || null;
          if (posterUrl && !posterUrl.startsWith("http")) {
            posterUrl = "https://image.tmdb.org/t/p/w500" + posterUrl;
          }

          const rawDuration = first.duration || first.runtime || first.play_time || null;
          let accurateDuration = formatAccurateDuration(rawDuration, isSeries);

          // Build season & episode list if series
          let seasons = [];
          if (isSeries) {
            if (validSeasonEntries.length > 0) {
              validSeasonEntries.forEach((sObj, idx) => {
                const sNum = parseInt(sObj.se || sObj.season || (idx + 1), 10) || (idx + 1);
                const epTotal = parseInt(sObj.ep || sObj.episodes || 10, 10) || 10;
                const episodes = [];
                for (let ep = 1; ep <= epTotal; ep++) {
                  episodes.push({
                    season: sNum,
                    number: ep,
                    episode_number: ep,
                    title: `Episode ${ep}`,
                    duration: "45-55 min",
                  });
                }
                seasons.push({ number: sNum, season_number: sNum, episodes });
              });
              seasons.sort((a, b) => a.number - b.number);
            } else {
              const sCount = Math.max(1, parseInt(first.season, 10) || 1);
              seasons = buildDefaultSeasons(sCount, 10);
            }
          }

          return {
            statusCode: 200,
            headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
            body: JSON.stringify({
              id: { provider: "moviebox", value: id },
              title,
              media_type: isSeries ? "series" : "movie",
              year,
              description: first.dis ? first.dis.replace(/^"|"$/g, "") : "Stream directly in browser.",
              tagline: null,
              imdb_rating: first.vote_average ? String(first.vote_average) : "8.5",
              director: first.director || null,
              stars: first.star || null,
              prints: null,
              audios: null,
              poster_url: posterUrl,
              duration: accurateDuration,
              genres: first.genre || [],
              seasons,
              dubs: [],
            }),
          };
        }
      }
    } catch {}
  }

  // 3. Fallback: If numeric ID was not found or mismatched in imdb3.shop, check TMDB before generic IMDb search
  if (params.provider !== "tmdb" && /^\d+$/.test(String(id))) {
    const tmdbFallback = await handleTmdbDetails(id, params).catch(() => null);
    if (tmdbFallback && (!params.title || doesTitleRoughlyMatch(JSON.parse(tmdbFallback.body || "{}").title, params.title))) {
      return tmdbFallback;
    }
  }
  if (params.title) {
    const clean = params.title.replace(/\[.*?\]|\(.*?\)|\bS\d+(-S\d+)?\b/gi, "").trim();
    const imdbItems = await searchIMDb(clean);
    if (imdbItems.length > 0) {
      const preferSeries = params.type === "tv" || /\bS\d+/i.test(params.title || "");
      const top = (preferSeries ? imdbItems.find(x => x.media_type === "series") : null) || imdbItems[0];
      const isSeries = top.media_type === "series" || preferSeries;
      let seasons = [];
      let accurateDuration = isSeries ? "45 min/ep" : "2h 05m (125 min)";
      if (isSeries) {
        const tvMazeData = await fetchTvMazeSeasons(top.id.value);
        if (tvMazeData && tvMazeData.seasons && tvMazeData.seasons.length > 0) {
          seasons = tvMazeData.seasons;
          if (tvMazeData.show?.runtime || tvMazeData.show?.averageRuntime) {
            accurateDuration = formatAccurateDuration(tvMazeData.show.runtime || tvMazeData.show.averageRuntime, true);
          }
        } else {
          const cmMeta = await resolveCinemetaMeta(top.id.value, true);
          const cmSeasons = cmMeta ? buildSeasonsFromVideos(cmMeta.videos) : [];
          seasons = cmSeasons.length > 0 ? cmSeasons : buildDefaultSeasons(1, 10);
          if (cmMeta?.runtime) accurateDuration = formatAccurateDuration(cmMeta.runtime, true);
        }
      } else {
        const cmMeta = await resolveCinemetaMeta(top.id.value, false);
        if (cmMeta?.runtime) accurateDuration = formatAccurateDuration(cmMeta.runtime, false);
      }
      return {
        statusCode: 200,
        headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
        body: JSON.stringify({
          id: { provider: "moviebox", value: top.id.value },
          title: top.title,
          media_type: isSeries ? "series" : "movie",
          year: top.year,
          description: `Stream ${top.title} in high definition with multi-audio and subtitles.`,
          tagline: null,
          imdb_rating: "8.5",
          director: null,
          stars: null,
          prints: null,
          audios: null,
          poster_url: top.poster_url,
          duration: accurateDuration,
          genres: ["Cinema"],
          seasons,
          dubs: [],
        }),
      };
    }
  }

  return {
    statusCode: 404,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: JSON.stringify({ error: "Details not found" }),
  };
}

// --- MovieBox Direct Stream Decryption & Resolution Engine ---
const MOVIEBOX_SECRET_BYTES = Buffer.from([
  0xef, 0xa8, 0x91, 0x97, 0x4e, 0xec, 0xd3, 0x14, 0x8d, 0xf6, 0x3a, 0xa6, 0x11, 0x60, 0x2d, 0xef,
  0xd1, 0x01, 0x25, 0x9b, 0xa5, 0x21, 0x02, 0x2c, 0x57, 0xae, 0x05, 0x66, 0xbd, 0x8e
]);

const MOVIEBOX_JWT_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOjU1OTgyNTYzMTU5MjA0NDM0ODAsImV4cCI6MTgwMjU4NDU3OCwiaWF0IjoxNzk0ODA4Mjc4fQ.Q5ShpbvyVH1F1CUa-HalY-iUrdlNwzpWBJFmriWAsgc";

function mbRandomSpoofedIp() {
  const prefixes = ["103.241", "49.36", "117.195", "106.198", "122.162", "157.32", "182.70", "103.58", "27.60", "59.90"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const c = Math.floor(Math.random() * 253) + 1;
  const d = Math.floor(Math.random() * 253) + 1;
  return `${prefix}.${c}.${d}`;
}

function mbRandomHex(len) {
  let s = "";
  for (let i = 0; i < len; i++) {
    s += Math.floor(Math.random() * 16).toString(16);
  }
  return s;
}

function mbRandomUuid() {
  return `${mbRandomHex(8)}-${mbRandomHex(4)}-${mbRandomHex(4)}-${mbRandomHex(4)}-${mbRandomHex(12)}`;
}

function mbGenerateClientInfoAndUa() {
  const androidVersions = [
    ["9", "PQ3A.190605.03081104"],
    ["10", "QP1A.191005.007.A3"],
    ["11", "RP1A.200720.011"],
    ["12", "S1B.220414.015"],
    ["13", "TQ2A.230405.003"],
  ];
  const redmiDevices = [
    ["23078RKD5C", "Redmi"],
    ["2201117TY", "Redmi"],
    ["2201117TG", "Redmi"],
    ["22101316G", "Redmi"],
    ["21121210G", "Redmi"],
    ["M2012K11AG", "Redmi"],
    ["M2007J20CG", "Redmi"],
  ];
  const versionCodes = [50020117, 50020118, 50020119, 50020120, 50020121];
  const android = androidVersions[Math.floor(Math.random() * androidVersions.length)];
  const device = redmiDevices[Math.floor(Math.random() * redmiDevices.length)];
  const versionCode = versionCodes[Math.floor(Math.random() * versionCodes.length)];

  const userAgent = `com.community.oneroom/${versionCode} (Linux; U; Android ${android[0]}; en_US; ${device[0]}; Build/${android[1]}; Cronet/135.0.7012.3)`;
  const clientInfo = JSON.stringify({
    package_name: "com.community.oneroom",
    version_name: "4.0.01.0813.03",
    version_code: versionCode,
    os: "android",
    os_version: android[0],
    install_ch: "ps",
    device_id: mbRandomHex(32),
    install_store: "ps",
    gaid: mbRandomUuid(),
    brand: device[1],
    model: device[0],
    system_language: "en",
    net: "NETWORK_WIFI",
    region: "US",
    timezone: "America/New_York",
    sp_code: "40401",
    "X-Play-Mode": "2"
  });

  return { userAgent, clientInfo };
}

function mbGenerateXClientToken(ts) {
  const tsStr = ts.toString();
  const rev = tsStr.split("").reverse().join("");
  const hash = crypto.createHash("md5").update(rev).digest("hex");
  return `${tsStr},${hash}`;
}

function mbSortedQueryString(urlStr) {
  try {
    const u = new URL(urlStr);
    const entries = Array.from(u.searchParams.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    if (entries.length === 0) return "";
    return entries.map(([k, v]) => `${k}=${v}`).join("&");
  } catch (_) {
    return "";
  }
}

function mbGenerateXTrSignature(method, accept, contentType, urlStr, ts) {
  let canonicalUrl = urlStr;
  try {
    const u = new URL(urlStr);
    const query = mbSortedQueryString(urlStr);
    canonicalUrl = query ? `${u.pathname}?${query}` : u.pathname;
  } catch (_) {}

  const canonical = [
    method.toUpperCase(),
    accept || "",
    contentType || "",
    "",
    ts.toString(),
    "",
    canonicalUrl
  ].join("\n");

  const hmac = crypto.createHmac("md5", MOVIEBOX_SECRET_BYTES).update(canonical).digest("base64");
  return `${ts}|2|${hmac}`;
}

async function fetchMovieboxDirectStreams(subjectId, season = 0, episode = 0) {
  if (!subjectId) return [];
  const url = `https://api6.aoneroom.com/wefeed-mobile-bff/subject-api/get?subjectId=${subjectId}`;
  const ts = Date.now();
  const { userAgent, clientInfo } = mbGenerateClientInfoAndUa();
  const ip = mbRandomSpoofedIp();

  const headers = {
    "accept": "application/json",
    "content-type": "application/json",
    "connection": "keep-alive",
    "user-agent": userAgent,
    "client-info": clientInfo,
    "x-client-token": mbGenerateXClientToken(ts),
    "x-tr-signature": mbGenerateXTrSignature("GET", "application/json", "application/json", url, ts),
    "x-forwarded-for": ip,
    "x-real-ip": ip,
    "authorization": `Bearer ${MOVIEBOX_JWT_TOKEN}`
  };

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];
    const json = await res.json();
    if (!json.data || !json.data.resourceDetectors) return [];

    const streams = [];
    const seenUrls = new Set();

    for (const det of json.data.resourceDetectors) {
      const items = (det.resolutionList && det.resolutionList.length > 0)
        ? det.resolutionList
        : [det];

      for (const item of items) {
        const streamUrl = item.resourceLink || item.downloadUrl;
        if (!streamUrl || typeof streamUrl !== "string" || !streamUrl.startsWith("http")) continue;
        if (streamUrl.includes("1c7de0bd3393702d9191801f15f88f8d") || streamUrl.includes("80da52722ee7de7a4303290af6783424")) continue; // deprecation notice
        const base = streamUrl.split("?")[0];
        if (seenUrls.has(base)) continue;
        seenUrls.add(base);

        let resVal = parseInt(item.resolution, 10);
        if (!resVal || isNaN(resVal)) {
          const match = streamUrl.match(/(\d{3,4})P/i) || (item.title || "").match(/(\d{3,4})P/i);
          resVal = match ? parseInt(match[1], 10) : 1080;
        }

        const size = parseInt(item.size || item.firstSize || item.totalSize, 10) || null;
        const codec = item.codecName || (streamUrl.includes("h265") ? "hevc" : "h264");
        const proxyUrl = `/api/stream?url=${encodeURIComponent(streamUrl)}`;

        streams.push({
          server: "MovieBox Direct",
          quality: `${resVal}p`,
          codec: codec,
          size_bytes: size,
          direct_url: streamUrl,
          proxy_url: proxyUrl,
          resource_id: item.resourceId || det.resourceId || null
        });
      }
    }

    // Also look for sibling dubs in parallel
    if (Array.isArray(json.data.dubs)) {
      const otherDubs = json.data.dubs.filter(d => !d.original && d.subjectId && d.subjectId !== subjectId).slice(0, 2);
      await Promise.allSettled(otherDubs.map(async (dub) => {
        try {
          const dubUrl = `https://api6.aoneroom.com/wefeed-mobile-bff/subject-api/get?subjectId=${dub.subjectId}`;
          const dubTs = Date.now();
          const dubHeaders = {
            "accept": "application/json",
            "content-type": "application/json",
            "user-agent": userAgent,
            "client-info": clientInfo,
            "x-client-token": mbGenerateXClientToken(dubTs),
            "x-tr-signature": mbGenerateXTrSignature("GET", "application/json", "application/json", dubUrl, dubTs),
            "x-forwarded-for": mbRandomSpoofedIp(),
            "authorization": `Bearer ${MOVIEBOX_JWT_TOKEN}`
          };
          const dubRes = await fetch(dubUrl, { headers: dubHeaders, signal: AbortSignal.timeout(2500) });
          if (dubRes.ok) {
            const dubJson = await dubRes.json();
            if (dubJson.data && dubJson.data.resourceDetectors) {
              for (const det of dubJson.data.resourceDetectors) {
                const items = (det.resolutionList && det.resolutionList.length > 0) ? det.resolutionList : [det];
                for (const item of items) {
                  const sUrl = item.resourceLink || item.downloadUrl;
                  if (!sUrl || !sUrl.startsWith("http")) continue;
                  const base = sUrl.split("?")[0];
                  if (seenUrls.has(base)) continue;
                  seenUrls.add(base);
                  const resVal = parseInt(item.resolution, 10) || 720;
                  const size = parseInt(item.size || item.firstSize, 10) || null;
                  streams.push({
                    server: `MovieBox (${dub.lanName || "Dub"})`,
                    quality: `${resVal}p`,
                    codec: item.codecName || "h264",
                    size_bytes: size,
                    direct_url: sUrl,
                    proxy_url: `/api/stream?url=${encodeURIComponent(sUrl)}`,
                    resource_id: item.resourceId || null
                  });
                }
              }
            }
          }
        } catch (_) {}
      }));
    }

    streams.sort((a, b) => (parseInt(b.quality, 10) || 0) - (parseInt(a.quality, 10) || 0));
    return streams;
  } catch (err) {
    console.error("fetchMovieboxDirectStreams error:", err.message);
    return [];
  }
}

const streamsCache = new Map();
const STREAMS_CACHE_TTL = 3600000; // 1 hour in-memory cache for ultra-fast instant streams

async function findMatchingMovieboxSubjectId(title, isSeries) {
  const clean = cleanTitle(title);
  if (!clean) return null;
  const targetCanon = getCanonical(clean);
  if (!targetCanon) return null;

  try {
    const res = await fetch(`https://api2.imdb4.shop/suggest.php?q=${encodeURIComponent(clean.toLowerCase())}&p=8`, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(2200),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const match = (json.results || []).find((r) => {
      if (!r || !r.id || getCanonical(r.title || "") !== targetCanon) return false;
      const rIsSeries = r.media_type === "tv" || r.media_type === "series" || r.type === "TV series";
      return isSeries ? rIsSeries : !rIsSeries;
    });
    if (!match) return null;

    const detailRes = await fetch(`https://api2.imdb3.shop/api/${isSeries ? "tv" : "movie"}/${match.id}`, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(2200),
    });
    if (!detailRes.ok) return null;
    const detailJson = await detailRes.json();
    const first = detailJson.results?.[0];
    if (first && first.subjectid && getCanonical(first.title || "") === targetCanon) {
      return { subjectId: String(first.subjectid).trim(), imdbId: match.imdb_id || null };
    }
  } catch {}
  return null;
}

async function handleStreams(id, params) {
  const provider = (params.provider || "").toLowerCase();
  let title = params.title || "";
  let yearHint = null;
  const reqSeason = parseInt(params.season || params.s || "0", 10) || 0;
  const reqEpisode = parseInt(params.episode || params.e || "0", 10) || 0;
  let isSeries = params.type === "tv" || reqSeason > 0 || reqEpisode > 0 || /\bS\d+/i.test(title);

  const forceRefresh = params.refresh === "1" || params.fresh === "1";
  const cacheKey = `streams:v11:${provider || "auto"}:${id}:${reqSeason}:${reqEpisode}:${isSeries ? "tv" : "movie"}`;
  const cached = !forceRefresh ? streamsCache.get(cacheKey) : null;
  if (cached && (Date.now() - cached.ts < STREAMS_CACHE_TTL)) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400"
      },
      body: JSON.stringify(cached.data),
    };
  }

  let imdbId = id.startsWith("tt") ? id : null;
  let tmdbId = (provider === "tmdb" && /^\d+$/.test(String(id))) ? String(id) : null;
  let subjectId = /^\d{15,20}$/.test(id) ? id : null;
  let releaseDateStr = "";
  let tmdbStatusStr = "";
  let origLang = "";
  let origCountries = [];

  if (tmdbId) {
    const tmdbKind = isSeries ? "tv" : "movie";
    try {
      const tmdbRes = await fetchTmdbJson(`/${tmdbKind}/${encodeURIComponent(tmdbId)}?append_to_response=external_ids`, 2500);
      if (tmdbRes.ok && tmdbRes.data) {
        if (!title) title = tmdbRes.data.title || tmdbRes.data.name || "";
        if (!imdbId && tmdbRes.data.external_ids?.imdb_id) {
          imdbId = tmdbRes.data.external_ids.imdb_id;
        }
        releaseDateStr = tmdbRes.data.release_date || tmdbRes.data.first_air_date || "";
        tmdbStatusStr = String(tmdbRes.data.status || "");
        origLang = String(tmdbRes.data.original_language || "").toLowerCase();
        origCountries = [
          ...(Array.isArray(tmdbRes.data.origin_country) ? tmdbRes.data.origin_country : []),
          ...((Array.isArray(tmdbRes.data.production_countries) ? tmdbRes.data.production_countries : []).map((c) => c?.iso_3166_1)),
        ].filter(Boolean).map((c) => String(c).toUpperCase());
      }
    } catch {}
    if (!subjectId && title) {
      const mbMatch = await findMatchingMovieboxSubjectId(title, isSeries);
      if (mbMatch) {
        if (mbMatch.subjectId) subjectId = mbMatch.subjectId;
        if (!imdbId && mbMatch.imdbId) imdbId = mbMatch.imdbId;
      }
    }
  } else if (!imdbId || !subjectId) {
    // Fast path: query expected type first with timeout
    const checkTypes = isSeries ? ["tv", "movie"] : ["movie", "tv"];
    for (const mtype of checkTypes) {
      try {
        const res = await fetch(`https://api2.imdb3.shop/api/${mtype}/${id}`, {
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(2500)
        });
        if (res.ok) {
          const json = await res.json();
          const first = json.results?.[0];
          if (first && first.title && (!title || doesTitleRoughlyMatch(first.title, title))) {
            title = first.title;
            const hasValidSeasons = Array.isArray(first.season) && first.season.some(s => (parseInt(s.se || s.season || 0, 10) > 0) && (parseInt(s.ep || s.episodes || 0, 10) > 0));
            if (first.media_type === "tv" || first.media_type === "series" || hasValidSeasons) {
              isSeries = true;
            }
            if (first.tm_id) {
              tmdbId = String(first.tm_id).trim() || null;
            }
            if (first.subjectid) {
              subjectId = String(first.subjectid).trim() || null;
            }
            if (first.release_date) {
              yearHint = extractYear(first.release_date);
              releaseDateStr = String(first.release_date || "");
            }
            break;
          }
        }
      } catch {}
    }
    if (!imdbId) {
      imdbId = await resolveImdbId(title, yearHint, isSeries);
    }
  }

  // Always resolve exact numeric TMDB ID from IMDb ID when missing!
  if (!tmdbId && imdbId) {
    try {
      const findRes = await fetchTmdbJson(`/find/${encodeURIComponent(imdbId)}?external_source=imdb_id`, 2500);
      if (findRes.ok && findRes.data) {
        const tvHit = (findRes.data.tv_results || [])[0];
        const movHit = (findRes.data.movie_results || [])[0];
        const chosen = isSeries ? (tvHit || movHit) : (movHit || tvHit);
        if (chosen?.id) {
          tmdbId = String(chosen.id);
          if (chosen === tvHit) isSeries = true;
          releaseDateStr = chosen.release_date || chosen.first_air_date || releaseDateStr;
        }
      }
    } catch {}
  }

  if (!subjectId && title) {
    const mbMatch = await findMatchingMovieboxSubjectId(title, isSeries).catch(() => null);
    if (mbMatch) {
      if (mbMatch.subjectId) subjectId = mbMatch.subjectId;
      if (!imdbId && mbMatch.imdbId) imdbId = mbMatch.imdbId;
      if (!tmdbId && mbMatch.tmdbId) tmdbId = mbMatch.tmdbId;
    }
  }

  if (!tmdbId && title) {
    try {
      const cleanQ = title.replace(/\[.*?\]|\(.*?\)|\bSeason\s*\d+(?:\s*-\s*\d+)?|\bS\d+(?:-S?\d+)?\b/gi, "").trim();
      const searchEndpoint = isSeries ? `/search/tv?query=${encodeURIComponent(cleanQ)}` : `/search/movie?query=${encodeURIComponent(cleanQ)}`;
      const sRes = await fetchTmdbJson(searchEndpoint, 2500);
      if (sRes.ok && Array.isArray(sRes.data?.results) && sRes.data.results[0]?.id) {
        const hit = sRes.data.results[0];
        if (doesTitleRoughlyMatch(hit.title || hit.name, cleanQ)) {
          tmdbId = String(hit.id);
          releaseDateStr = hit.release_date || hit.first_air_date || releaseDateStr;
        }
      } else {
        const multiRes = await fetchTmdbJson(`/search/multi?query=${encodeURIComponent(cleanQ)}`, 2500);
        if (multiRes.ok && Array.isArray(multiRes.data?.results)) {
          const match = multiRes.data.results.find(r => (r.media_type === "movie" || r.media_type === "tv") && doesTitleRoughlyMatch(r.title || r.name, cleanQ));
          if (match?.id) {
            tmdbId = String(match.id);
            if (match.media_type === "tv") isSeries = true;
            releaseDateStr = match.release_date || match.first_air_date || releaseDateStr;
          }
        }
      }
    } catch {}
  }

  // Fetch Cinemeta, TMDB release status (plus episode release status for TV), and Moviebox Direct streams concurrently
  const needEpCheck = Boolean(tmdbId && (isSeries || reqSeason > 0 || reqEpisode > 0) && reqSeason > 0 && reqEpisode > 0);
  const [cmMeta, tmdbReleaseMeta, tmdbEpisodeMeta, directStreams] = await Promise.all([
    (imdbId && !tmdbId) ? resolveCinemetaMeta(imdbId, isSeries).catch(() => null) : Promise.resolve(null),
    (tmdbId && (!releaseDateStr || !tmdbStatusStr)) ? fetchTmdbJson(`/${isSeries ? "tv" : "movie"}/${encodeURIComponent(tmdbId)}`, 2200).catch(() => null) : Promise.resolve(null),
    needEpCheck ? fetchTmdbJson(`/tv/${encodeURIComponent(tmdbId)}/season/${reqSeason}/episode/${reqEpisode}`, 2000).catch(() => null) : Promise.resolve(null),
    subjectId ? fetchMovieboxDirectStreams(subjectId, reqSeason, reqEpisode).catch(() => []) : Promise.resolve([])
  ]);

  if (cmMeta) {
    if (cmMeta.tmdbId && !tmdbId) tmdbId = cmMeta.tmdbId;
    if (!isSeries && cmMeta.isSeries) isSeries = true;
  }
  if (tmdbReleaseMeta?.ok && tmdbReleaseMeta.data) {
    releaseDateStr = tmdbReleaseMeta.data.release_date || tmdbReleaseMeta.data.first_air_date || releaseDateStr;
    tmdbStatusStr = String(tmdbReleaseMeta.data.status || tmdbStatusStr || "");
    if (!origLang && tmdbReleaseMeta.data.original_language) {
      origLang = String(tmdbReleaseMeta.data.original_language).toLowerCase();
    }
    if (origCountries.length === 0) {
      origCountries = [
        ...(Array.isArray(tmdbReleaseMeta.data.origin_country) ? tmdbReleaseMeta.data.origin_country : []),
        ...((Array.isArray(tmdbReleaseMeta.data.production_countries) ? tmdbReleaseMeta.data.production_countries : []).map((c) => c?.iso_3166_1)),
      ].filter(Boolean).map((c) => String(c).toUpperCase());
    }
  }

  let isUnreleased = false;
  const nonReleasedStatus = tmdbStatusStr && !/^(released|returning series|ended|canceled)$/i.test(tmdbStatusStr);
  if ((releaseDateStr && /^\d{4}-\d{2}-\d{2}/.test(releaseDateStr) && Date.parse(releaseDateStr) > Date.now()) || nonReleasedStatus) {
    if (directStreams.length === 0) {
      isUnreleased = true;
    }
  }
  if (!isUnreleased && needEpCheck && directStreams.length === 0 && tmdbEpisodeMeta?.ok && tmdbEpisodeMeta.data) {
    const epData = tmdbEpisodeMeta.data;
    if (!isEpisodeReleased(epData.air_date, epData.name)) {
      isUnreleased = true;
      if (epData.air_date) releaseDateStr = epData.air_date;
    }
  }

  const season = reqSeason > 0 ? reqSeason : 1;
  const episode = reqEpisode > 0 ? reqEpisode : 1;
  const isSeriesMode = isSeries || reqSeason > 0 || reqEpisode > 0;
  const aliasMatchKey = title ? BENGALI_TITLE_ALIASES[getCanonical(title)] : null;
  const isBengali = origLang === "bn"
    || origCountries.includes("BD")
    || Boolean(BENGALI_VERIFIED_EMBEDS[String(tmdbId || "")])
    || Boolean(BENGALI_VERIFIED_EMBEDS[String(imdbId || "")])
    || Boolean(aliasMatchKey)
    || BENGALI_TITLE_HINT_RE.test(title);
  const candidateEmbeds = buildEmbedUrls({ imdbId, tmdbId, title, id, isSeries: isSeriesMode, season, episode });
  const [{ embedUrls: backendEmbedUrls, clientCheckServers }, bengaliArchiveServers] = await Promise.all([
    verifyAvailableEmbedServers(candidateEmbeds, {
      tmdbId,
      imdbId,
      isSeries: isSeriesMode,
      season,
      episode,
      isUnreleased,
      hasDirectStreams: directStreams.length > 0,
    }),
    !isUnreleased
      ? probeBengaliCloudArchives({
          tmdbId,
          imdbId,
          title,
          isSeries: isSeriesMode,
          season,
          episode,
          isBengali,
          allowDynamicYt: isBengali || (!tmdbId && Boolean(title)),
        }).catch(() => [])
      : Promise.resolve([]),
  ]);
  const verifiedEmbedUrls = [...backendEmbedUrls, ...bengaliArchiveServers];
  if (verifiedEmbedUrls.length === 0 && !isUnreleased && title && !isBengali && tmdbId && directStreams.length === 0 && clientCheckServers.length === 0) {
    const ytFallback = await searchVerifiedYouTubeEmbed({
      title,
      isSeries: isSeriesMode,
      season,
      episode,
      preferBengali: false,
    });
    if (ytFallback) {
      verifiedEmbedUrls.push({
        name: "Bangla Cloud HD (YouTube)",
        url: `https://www.youtube.com/embed/${ytFallback.vidId}?autoplay=1&rel=0&modestbranding=1`,
        quality: "HD",
        priority: 4,
        verifiedExact: true,
        badge: "Verified (YouTube)",
        ping_ms: 45,
      });
    }
  }
  verifiedEmbedUrls.sort((a, b) => {
    if (Boolean(a.verifiedExact) !== Boolean(b.verifiedExact)) {
      return a.verifiedExact ? -1 : 1;
    }
    if ((a.priority || 9) !== (b.priority || 9)) {
      return (a.priority || 9) - (b.priority || 9);
    }
    if ((a.quality === "CAM") !== (b.quality === "CAM")) {
      return a.quality === "CAM" ? 1 : -1;
    }
    return (a.ping_ms || 999) - (b.ping_ms || 999);
  });
  const finalEmbedUrls = verifiedEmbedUrls.slice(0, 8);

  const defaultStreamUrl = directStreams.length > 0 ? directStreams[0].proxy_url || directStreams[0].direct_url : null;
  const primaryResourceId = directStreams.length > 0 ? directStreams[0].resource_id : null;

  const responseData = {
    releases: [],
    streams: directStreams,
    default_stream_url: defaultStreamUrl,
    resource_id: primaryResourceId,
    embed_urls: finalEmbedUrls,
    client_check_servers: clientCheckServers,
    verified: true,
    total_checked: candidateEmbeds.length,
    available_count: directStreams.length + finalEmbedUrls.length,
    unreleased: isUnreleased,
    release_date: releaseDateStr || null,
    tmdb_id: tmdbId || null,
    imdb_id: imdbId || null,
  };

  streamsCache.set(cacheKey, { ts: Date.now(), data: responseData });

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": forceRefresh ? "no-store" : "public, max-age=120, s-maxage=300, stale-while-revalidate=600"
    },
    body: JSON.stringify(responseData),
  };
}

exports.handler = async (event) => {
  const path = event.path || "";
  const params = event.queryStringParameters || {};

  // Strip prefixes
  const cleanPath = path
    .replace(/^\/\.netlify\/functions\/api/, "")
    .replace(/^\/api/, "")
    .replace(/\/+$/, "") || "/";

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      },
      body: "",
    };
  }

  if (cleanPath === "/stream") {
    const streamUrl = params.url || "";
    if (streamUrl) {
      return {
        statusCode: 302,
        headers: {
          "Location": streamUrl,
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
          "Cache-Control": "public, max-age=3600",
        },
        body: "",
      };
    }
    return {
      statusCode: 400,
      headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
      body: JSON.stringify({ error: "Missing stream url" }),
    };
  }

  if (cleanPath === "/tmdb" || cleanPath.startsWith("/tmdb/")) {
    const tmdbEndpoint = params.endpoint || cleanPath.replace(/^\/tmdb/, "") || "/trending/all/week";
    const apiKey = process.env.VITE_TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY || process.env.TMDB_API_KEY || "15d2ea6d0dc1d476efbca3eba2b9bbfb";
    const isBearer = Boolean(apiKey && (apiKey.startsWith("ey") || apiKey.length > 40));
    const sep = tmdbEndpoint.includes("?") ? "&" : "?";
    const fullUrl = isBearer
      ? `https://api.themoviedb.org/3${tmdbEndpoint}`
      : `https://api.themoviedb.org/3${tmdbEndpoint}${sep}api_key=${encodeURIComponent(apiKey)}`;
    const headers = { "Accept": "application/json", "User-Agent": USER_AGENT };
    if (isBearer) {
      headers["Authorization"] = `Bearer ${apiKey}`;
    }
    try {
      const resp = await fetch(fullUrl, { headers });
      const data = await resp.json();
      return {
        statusCode: resp.status || 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400"
        },
        body: JSON.stringify(data)
      };
    } catch (err) {
      return {
        statusCode: 502,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify({ error: "TMDB API proxy error: " + err.message })
      };
    }
  }

  if (cleanPath === "/platforms") {
    return handlePlatforms();
  }
  if (cleanPath === "/platform") {
    return handlePlatformContent(params);
  }
  if (cleanPath === "/languages") {
    return handleLanguages();
  }
  if (cleanPath === "/language") {
    return handleLanguageContent(params);
  }
  if (cleanPath === "/sports" || cleanPath === "/live-sports") {
    return handleSports(params);
  }
  if (cleanPath === "/sports-stream" || cleanPath === "/sports-player") {
    return handleSportsStream(params);
  }
  if (cleanPath === "/browse") {
    return handleBrowse();
  }
  if (cleanPath === "/trending" || cleanPath === "/movies" || cleanPath === "/series") {
    const browseRes = await handleBrowse();
    if (browseRes.statusCode === 200) {
      try {
        const bData = JSON.parse(browseRes.body);
        let items = [];
        if (cleanPath === "/trending") items = bData.trending || bData.hero_slides || [];
        else if (cleanPath === "/movies") items = bData.movies || [];
        else if (cleanPath === "/series") items = bData.series || [];
        return {
          statusCode: 200,
          headers: browseRes.headers,
          body: JSON.stringify({ items, total: items.length }),
        };
      } catch (_) {}
    }
    return browseRes;
  }
  if (cleanPath === "/homepage") {
    return handleHomepage(params);
  }
  if (cleanPath === "/search") {
    return handleSearch(params);
  }
  if (cleanPath === "/suggest") {
    return handleSuggest(params);
  }
  if (cleanPath.startsWith("/details/")) {
    const id = cleanPath.replace("/details/", "");
    return handleDetails(id, params);
  }
  if (cleanPath.startsWith("/streams/")) {
    const id = cleanPath.replace("/streams/", "");
    return handleStreams(id, params);
  }

  return {
    statusCode: 404,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache, no-store, must-revalidate"
    },
    body: JSON.stringify({ error: `Not found: ${cleanPath}` }),
  };
};

