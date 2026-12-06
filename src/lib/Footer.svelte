<script lang="ts">
    let { lang = "de" }: { lang?: "de" | "en" } = $props();
    const text = {
        de: { rights: "Alle Rechte vorbehalten.", imprint: "Impressum", privacy: "Datenschutz" },
        en: { rights: "All rights reserved.", imprint: "Legal notice", privacy: "Privacy policy" },
    };
    let t = $derived(text[lang]);
</script>

<footer class="py-12 px-8 bg-carbon-black-950 text-center text-carbon-black-400 font-sans text-sm font-light">
    <nav class="flex justify-center gap-8 mb-4 text-base">
        <a href="/impressum/" class="text-carbon-black-200 hover:text-white underline-offset-4 hover:underline">{t.imprint}</a>
        <a href="/datenschutz/" class="text-carbon-black-200 hover:text-white underline-offset-4 hover:underline">{t.privacy}</a>
    </nav>
    <p>&copy; {new Date().getFullYear()} Amabile Brass. {t.rights}</p>
</footer>
