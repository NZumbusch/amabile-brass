<script lang="ts">
    import Icon from "@iconify/svelte/dist/OfflineIcon.svelte";
    import "./lib/icons";
    import Footer from "./lib/Footer.svelte";
    import legal from "./content/legal.json";
    import privacyTemplate from "./content/datenschutz.html?raw";

    let { page }: { page: "impressum" | "datenschutz" } = $props();

    // Datenschutzerklärung (eRecht24, ergänzt um Brevo). Platzhalter kommen aus legal.json.
    const escape = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const privacyHtml = privacyTemplate
        .replaceAll("{{NAME}}", escape(legal.name || "Amabile Brass"))
        .replaceAll("{{STREET}}", escape(legal.street))
        .replaceAll("{{CITY}}", escape(legal.city))
        .replaceAll("{{EMAIL}}", escape(legal.email));
</script>

{#snippet address()}
    Amabile Brass<br />
    {#if legal.name}{legal.name}<br />{/if}
    {#if legal.street}{legal.street}<br />{/if}
    {legal.city}<br />
    Deutschland
{/snippet}

{#snippet contact()}
    E-Mail: <a href="mailto:{legal.email}">{legal.email}</a>
    {#if legal.phone}<br />Telefon: {legal.phone}{/if}
{/snippet}

<div class="min-h-screen flex flex-col bg-pale-oak-50 text-carbon-black-900">
    <header class="bg-wine-plum-900 text-white px-8 md:px-24 py-6">
        <div class="max-w-3xl mx-auto flex items-center justify-between gap-6">
            <a href="/" class="inline-flex items-center gap-2 font-sans text-base text-pale-oak-100 hover:text-white">
                <Icon icon="mdi:arrow-left" width="1.3rem" height="1.3rem" /> Zur Startseite
            </a>
            <a href="/" class="font-serif text-2xl md:text-3xl">Amabile Brass</a>
        </div>
    </header>

    <main class="legal flex-1 px-8 md:px-24 py-16 md:py-24">
        <article class="max-w-3xl mx-auto font-sans text-lg font-light leading-relaxed text-carbon-black-700">
            {#if page === "impressum"}
                <h1>Impressum</h1>

                <h2>Angaben gemäß § 5 DDG</h2>
                <p>{@render address()}</p>

                <h2>Kontakt</h2>
                <p>{@render contact()}</p>

                <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
                <p>{legal.name || "Amabile Brass"}<br />{#if legal.street}{legal.street}<br />{/if}{legal.city}</p>

                <h2>Haftung für Links</h2>
                <p>
                    Unsere Website enthält Links zu externen Websites Dritter (z.&nbsp;B. YouTube, Instagram, Google Maps, Ticketanbieter),
                    auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter
                    oder Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.
                </p>

                <h2>Urheberrecht</h2>
                <p>
                    Die Texte, Fotos und Videos auf dieser Website unterliegen dem deutschen Urheberrecht. Eine Verwendung außerhalb
                    der Grenzen des Urheberrechts bedarf unserer vorherigen Zustimmung.
                </p>
            {:else}
                {@html privacyHtml}
            {/if}
        </article>
    </main>

    <Footer />
</div>

<style>
    .legal :global(h1) {
        font-family: theme("fontFamily.serif");
        font-size: 2.1rem;
        line-height: 1.15;
        hyphens: auto;
        overflow-wrap: break-word;
        color: theme("colors.carbon-black.900");
        margin-bottom: 2rem;
    }
    @media (min-width: 768px) {
        .legal :global(h1) { font-size: 2.9rem; }
    }
    .legal :global(h2) {
        font-family: theme("fontFamily.serif");
        font-size: 1.6rem;
        line-height: 1.3;
        color: theme("colors.carbon-black.800");
        margin-top: 2.75rem;
        margin-bottom: 1rem;
        scroll-margin-top: 2rem;
    }
    .legal :global(h3) {
        font-family: theme("fontFamily.sans");
        font-size: 1.25rem;
        font-weight: 600;
        color: theme("colors.carbon-black.800");
        margin-top: 2rem;
        margin-bottom: 0.75rem;
        scroll-margin-top: 2rem;
    }
    .legal :global(h4) {
        font-family: theme("fontFamily.sans");
        font-size: 1.05rem;
        font-weight: 600;
        color: theme("colors.carbon-black.700");
        margin-top: 1.5rem;
        margin-bottom: 0.5rem;
    }
    .legal :global(p) { margin-bottom: 1.1rem; }
    .legal :global(ul) { list-style: disc; padding-left: 1.5rem; margin-bottom: 1.1rem; }
    .legal :global(li) { margin-bottom: 0.3rem; }
    .legal :global(strong) { font-weight: 600; color: theme("colors.carbon-black.800"); }
    .legal :global(a) {
        color: theme("colors.wine-plum.700");
        text-decoration: underline;
        text-underline-offset: 3px;
        overflow-wrap: anywhere;
    }
    .legal :global(a:hover) { color: theme("colors.wine-plum.500"); }
</style>
