import { defineConfig, type Plugin } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { enhancedImages } from '@sveltejs/enhanced-img';
import { readFileSync } from 'node:fs';
import { parseAdmission, type Concert } from './src/lib/concert';
import { fileURLToPath } from 'node:url';

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const SITE_URL = 'https://amabilebrass.de';

/** UTC offset of Europe/Berlin (e.g. "+01:00") on the given day and time. */
function berlinOffset(date: string, time: string): string {
    const instant = new Date(`${date}T${time}:00Z`);
    const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' })
        .formatToParts(instant)
        .find(p => p.type === 'timeZoneName')?.value ?? 'GMT+01:00';
    return name.replace('GMT', '') || '+00:00';
}

/** Concerts without an end time are assumed to last this long (for search engines only). */
const DEFAULT_DURATION_MINUTES = 90;

/** Local date + minutes since midnight → ISO with Berlin offset, rolling over past midnight. */
function berlinIso(date: string, minutes: number): string {
    const day = new Date(`${date}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() + Math.floor(minutes / 1440));
    const d = day.toISOString().slice(0, 10);
    const m = minutes % 1440;
    const hhmm = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    return `${d}T${hhmm}:00${berlinOffset(d, hhmm)}`;
}

/** "16:00" or "16:00 - 17:30" → ISO start/end with Berlin offset; no end → start + 90 min. */
function eventTimes(date: string, time: string) {
    const [start, end] = (time ?? '').match(/\d{1,2}:\d{2}/g) ?? [];
    if (!start) return { startDate: date };
    const toMinutes = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    const startMin = toMinutes(start);
    let endMin = end ? toMinutes(end) : startMin + DEFAULT_DURATION_MINUTES;
    if (endMin <= startMin) endMin += 1440; // ends after midnight
    return { startDate: berlinIso(date, startMin), endDate: berlinIso(date, endMin) };
}

/** Optional admission/ticket data from the CMS → schema.org Offer. */
function eventOffer(c: Concert) {
    const admission = parseAdmission(c.price);
    if (!admission && !c.ticketUrl) return {};
    const offer: Record<string, unknown> = {
        '@type': 'Offer',
        url: c.ticketUrl || `${SITE_URL}/#concerts`,
        availability: 'https://schema.org/InStock',
    };
    const price = admission?.kind === 'free' || admission?.kind === 'donation' ? 0 : admission?.amount;
    if (price !== undefined) {
        offer.price = price;
        offer.priceCurrency = 'EUR';
    }
    if (c.ticketsFrom) offer.validFrom = `${c.ticketsFrom}T00:00:00${berlinOffset(c.ticketsFrom, '00:00')}`;
    return { offers: offer };
}

/** CMS description, or one generated from title and venue. */
function eventDescription(c: Concert): string {
    return c.description?.de?.trim()
        || `${c.title.de} – Konzert von Amabile Brass, dem Blechbläserquartett mit Althorn, zwei Euphonien und Tuba. Ort: ${c.location.de}.`;
}

/**
 * Adds schema.org data (ensemble + concerts) to index.html at build time, so search
 * engines can show the concerts as events. Regenerated on every build from concerts.json.
 */
function structuredData(): Plugin {
    return {
        name: 'amabile-structured-data',
        transformIndexHtml() {
            const { concerts } = JSON.parse(readFileSync('src/content/concerts.json', 'utf8'));
            const { coverImage } = JSON.parse(readFileSync('src/content/site.json', 'utf8'));
            const group = {
                '@type': 'MusicGroup',
                '@id': `${SITE_URL}/#group`,
                name: 'Amabile Brass',
                url: `${SITE_URL}/`,
                logo: `${SITE_URL}/img/icons/amabile_logo.png`,
                image: `${SITE_URL}${coverImage}`,
                email: 'info@amabilebrass.de',
                sameAs: [
                    'https://www.youtube.com/@AmabileBrass',
                    'https://www.instagram.com/amabile.brass',
                ],
            };
            const events = (concerts as Concert[]).map((c) => ({
                '@type': 'MusicEvent',
                name: c.title.de,
                description: eventDescription(c),
                ...eventTimes(c.date, c.time),
                eventStatus: 'https://schema.org/EventScheduled',
                eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                location: { '@type': 'Place', name: c.location.de, address: c.location.de },
                image: `${SITE_URL}${coverImage}`,
                performer: { '@id': `${SITE_URL}/#group` },
                organizer: { '@id': `${SITE_URL}/#group` },
                ...eventOffer(c),
            }));
            const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [group, ...events] })
                .replace(/</g, '\\u003c');
            return [{ tag: 'script', attrs: { type: 'application/ld+json' }, children: json, injectTo: 'head' }];
        },
    };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), enhancedImages(), structuredData()],
  server: { host: true },
  base: process.env.BASE,
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        impressum: page('./impressum/index.html'),
        datenschutz: page('./datenschutz/index.html'),
        newsletter: page('./newsletter-bestaetigt/index.html'),
      },
    },
  },
})
