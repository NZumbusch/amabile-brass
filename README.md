# Amabile Brass Website

Source code for the [Amabile Brass](https://amabilebrass.de) website. Lightweight single-page site built with Svelte 5, Vite, and Tailwind CSS.

## Development Setup

To run the project locally:

1. Install dependencies:

```bash
npm install
```

2. Start the development server:
11
```bash
npm run dev
```

## Managing Content

Content lives in `src/content/*.json` and can be edited in [Pages CMS](https://pagescms.org) (config: `.pages.yml`).

- **Concerts** (`concerts.json`), **biography** (`biography.json`), **cover image** (`site.json`).
- **Impressum & Datenschutz** (`legal.json`): name and address of the responsible person. The pages are `impressum/` and `datenschutz/` (component: `src/Legal.svelte`).
- **Newsletter** (`site.json` → `newsletterFormUrl`): the `action` URL of a Brevo embedded form (`https://….sibforms.com/serve/…`). If empty, visitors are asked to subscribe by email instead.
- **Videos** (`videos.json`): on every build, `scripts/fetch-videos.mjs` reads the latest videos from the YouTube channel's public RSS feed (no API key) and downloads the thumbnails, so visitors only connect to YouTube after clicking play. Videos in `manual` are shown first and serve as a fallback if YouTube can't be reached. The deploy workflow also runs daily, so new uploads appear automatically.

Fonts and icons are bundled with the site (no Google Fonts / Iconify API requests). To add an icon, list it in `scripts/build-icons.mjs` and run `npm run icons`.

## Deployment

The site is hosted on GitHub Pages and deployed automatically by the GitHub Actions workflow (`.github/workflows/deploy.yaml`) on every push to `main`. To preview a production build locally, run `npm run build && npm run preview`.

The custom domain (`amabilebrass.de`) is routed via the `public/CNAME` file. If the domain stops resolving after a deployment, verify that your DNS host's A-records still point to the official GitHub Pages IP addresses.
