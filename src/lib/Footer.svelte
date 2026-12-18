<script lang="ts">
    import PrivacySettings from "./PrivacySettings.svelte";
    import { privacyDialog } from "./media.svelte";

    let { lang = "de" }: { lang?: "de" | "en" } = $props();
    const text = {
        de: { rights: "Alle Rechte vorbehalten.", imprint: "Impressum", privacy: "Datenschutz", settings: "Datenschutz-Einstellungen" },
        en: { rights: "All rights reserved.", imprint: "Legal notice", privacy: "Privacy policy", settings: "Privacy settings" },
    };
    let t = $derived(text[lang]);
    const link = "hover:text-pale-oak-100 underline decoration-dotted underline-offset-4 transition-colors cursor-pointer";
</script>

<footer class="py-12 px-8 bg-carbon-black-950 text-center text-carbon-black-400 font-sans text-sm font-light">
    <p>&copy; {new Date().getFullYear()} Amabile Brass. {t.rights}</p>
    <p class="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <a href="/impressum/" class={link}>{t.imprint}</a>
        <a href="/datenschutz/" class={link}>{t.privacy}</a>
        <button onclick={() => (privacyDialog.open = true)} class={link}>{t.settings}</button>
    </p>
</footer>

<PrivacySettings {lang} />
