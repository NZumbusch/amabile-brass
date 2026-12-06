// Holt beim Build die neuesten Videos des YouTube-Kanals (öffentlicher RSS-Feed,
// kein API-Schlüssel nötig) und lädt die Vorschaubilder herunter. Die Bilder
// liegen dann auf unserem eigenen Server: Besucher haben erst Kontakt zu
// YouTube, wenn sie ein Video aktiv starten.
//
// Ergebnis: src/generated/videos.json + public/generated/yt/<id>.jpg
// Schlägt etwas fehl, wird die manuelle Liste aus src/content/videos.json
// verwendet. Der Build bricht nie wegen YouTube ab.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const config = JSON.parse(readFileSync(new URL("src/content/videos.json", root), "utf8"));
const outDir = new URL("src/generated/", root);
const thumbDir = new URL("public/generated/yt/", root);
mkdirSync(outDir, { recursive: true });
mkdirSync(thumbDir, { recursive: true });

const UA = { "User-Agent": "Mozilla/5.0 (compatible; amabilebrass.de site build)", "Accept-Language": "de,en;q=0.8" };
const get = (url, timeoutMs = 15000) => fetch(url, { headers: UA, signal: AbortSignal.timeout(timeoutMs) });

const decode = (s) => s
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const isId = (id) => /^[A-Za-z0-9_-]{11}$/.test(id);

async function resolveChannelId() {
    if (config.channelId) return config.channelId;
    if (!config.channelHandle) return null;
    const res = await get(`https://www.youtube.com/@${encodeURIComponent(config.channelHandle)}`);
    if (!res.ok) throw new Error(`Kanalseite: HTTP ${res.status}`);
    const html = await res.text();
    const m = html.match(/"externalId":"(UC[\w-]{22})"/)
        ?? html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)
        ?? html.match(/"channelId":"(UC[\w-]{22})"/);
    if (!m) throw new Error("Kanal-ID nicht gefunden");
    console.log(`[videos] Kanal-ID: ${m[1]} (kann in src/content/videos.json als channelId eingetragen werden)`);
    return m[1];
}

function parseFeed(xml) {
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
        id: e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "",
        title: decode(e.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
        published: e.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
        isShort: /<link[^>]+href="https:\/\/www\.youtube\.com\/shorts\//.test(e),
    })).filter((v) => isId(v.id));
}

async function fetchLatest() {
    const channelId = await resolveChannelId();
    if (!channelId) return [];
    // Die Playlist "UULF…" enthält nur normale Videos (ohne Shorts/Livestreams).
    const feeds = config.includeShorts
        ? [`channel_id=${channelId}`]
        : [`playlist_id=UULF${channelId.slice(2)}`, `channel_id=${channelId}`];
    let lastError;
    for (const q of feeds) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const res = await get(`https://www.youtube.com/feeds/videos.xml?${q}`);
                if (!res.ok) throw new Error(`Feed ${q}: HTTP ${res.status}`);
                let videos = parseFeed(await res.text());
                if (!config.includeShorts) videos = videos.filter((v) => !v.isShort);
                return videos;
            } catch (err) {
                lastError = err;
                await new Promise((r) => setTimeout(r, 1500 * attempt));
            }
        }
    }
    throw lastError;
}

async function downloadThumb(id) {
    const file = new URL(`${id}.jpg`, thumbDir);
    if (existsSync(file)) return true;
    for (const size of ["maxresdefault", "sddefault", "hqdefault"]) {
        try {
            const res = await get(`https://i.ytimg.com/vi/${id}/${size}.jpg`);
            if (!res.ok) continue;
            writeFileSync(file, Buffer.from(await res.arrayBuffer()));
            return true;
        } catch { /* nächste Größe versuchen */ }
    }
    return false;
}

const manual = (config.manual ?? [])
    .map((v) => ({ id: String(v.id ?? "").trim().replace(/^.*(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11}).*$/, "$1"), title: v.title ?? "" }))
    .filter((v) => isId(v.id));

let videos = [];
let source = "manual";
try {
    const latest = await fetchLatest();
    if (latest.length) {
        // Manuell eingetragene Videos stehen vorne, danach die neuesten vom Kanal.
        const seen = new Set(manual.map((v) => v.id));
        videos = [...manual, ...latest.filter((v) => !seen.has(v.id))];
        source = "youtube";
    }
} catch (err) {
    console.warn(`[videos] YouTube nicht erreichbar (${err.message}). Verwende manuelle Liste.`);
}
if (source === "manual") videos = manual;
videos = videos.slice(0, Math.max(manual.length, Number(config.count) || 4));

for (const v of videos) v.thumb = (await downloadThumb(v.id)) ? `/generated/yt/${v.id}.jpg` : "";

writeFileSync(new URL("videos.json", outDir), JSON.stringify({ source, videos }, null, 2) + "\n");
console.log(`[videos] ${videos.length} Video(s) aus ${source === "youtube" ? "YouTube-Feed" : "manueller Liste"}`);
