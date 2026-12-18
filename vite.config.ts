import { defineConfig, type Plugin } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { enhancedImages } from '@sveltejs/enhanced-img';
import { readFileSync } from 'node:fs';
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

/** "16:00" or "16:00 - 17:30" → ISO start/end with Berlin offset. */
function eventTimes(date: string, time: string) {
    const [start, end] = (time ?? '').match(/\d{1,2}:\d{2}/g) ?? [];
    const iso = (t?: string) => {
        if (!t) return undefined;
        const hhmm = t.padStart(5, '0');
        return `${date}T${hhmm}:00${berlinOffset(date, hhmm)}`;
    };
    return { startDate: iso(start) ?? date, endDate: iso(end) };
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
            const events = concerts.map((c: any) => ({
                '@type': 'MusicEvent',
                name: c.title.de,
                ...eventTimes(c.date, c.time),
                eventStatus: 'https://schema.org/EventScheduled',
                eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                location: { '@type': 'Place', name: c.location.de, address: c.location.de },
                image: `${SITE_URL}${coverImage}`,
                performer: { '@id': `${SITE_URL}/#group` },
                organizer: { '@id': `${SITE_URL}/#group` },
                ...(c.ticketUrl ? { offers: { '@type': 'Offer', url: c.ticketUrl } } : {}),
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
