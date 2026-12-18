<script lang="ts">
    import Icon from "@iconify/svelte/dist/OfflineIcon.svelte";
    import { consent, setYoutubeAlways, privacyDialog } from "./media.svelte";

    type Language = "de" | "en";
    let { lang }: { lang: Language } = $props();

    let dialog: HTMLDialogElement | undefined = $state();

    const text = {
        de: {
            title: "Datenschutz-Einstellungen",
            intro: "Diese Website verwendet keine Tracking- oder Werbe-Cookies. Externe Inhalte werden erst nach Ihrer Zustimmung geladen.",
            youtube: "YouTube-Videos",
            youtubeDesc: "Videos werden von YouTube (Google Ireland Ltd.) bereitgestellt. Beim Laden werden Daten wie Ihre IP-Adresse an Google übertragen und ggf. Cookies gesetzt, auch in den USA. Ohne Zustimmung fragen wir vor jedem Video nach.",
            always: "Immer laden",
            close: "Schließen",
        },
        en: {
            title: "Privacy settings",
            intro: "This website does not use tracking or advertising cookies. External content is only loaded with your consent.",
            youtube: "YouTube videos",
            youtubeDesc: "Videos are provided by YouTube (Google Ireland Ltd.). Loading them transfers data such as your IP address to Google and may set cookies, including in the USA. Without consent, we ask before each video.",
            always: "Always load",
            close: "Close",
        },
    };
    let t = $derived(text[lang]);

    $effect(() => {
        if (!dialog) return;
        if (privacyDialog.open && !dialog.open) dialog.showModal();
        if (!privacyDialog.open && dialog.open) dialog.close();
    });
</script>

<!-- Backdrop click closes the dialog; keyboard users close it with Esc or the buttons. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
    bind:this={dialog}
    onclose={() => (privacyDialog.open = false)}
    onclick={(e) => { if (e.target === dialog) privacyDialog.open = false; }}
    class="w-[calc(100%-2rem)] max-w-lg rounded-2xl p-0 bg-pale-oak-50 text-carbon-black-900 shadow-2xl backdrop:bg-carbon-black-950/70 backdrop:backdrop-blur-sm"
>
    <div class="p-7 md:p-9">
        <div class="flex items-start justify-between gap-4 mb-4">
            <h2 class="font-serif text-2xl md:text-3xl text-carbon-black-900">{t.title}</h2>
            <button onclick={() => (privacyDialog.open = false)} class="p-1 -mr-1 text-carbon-black-500 hover:text-carbon-black-900 cursor-pointer" aria-label={t.close}>
                <Icon icon="mdi:close" width="1.5rem" height="1.5rem" />
            </button>
        </div>
        <p class="font-sans font-light text-carbon-black-700 leading-relaxed mb-6">{t.intro}</p>

        <div class="rounded-xl border border-powder-blue-200 bg-white p-5">
            <div class="flex items-center justify-between gap-4 mb-2">
                <span class="font-sans font-medium text-carbon-black-900 flex items-center gap-2">
                    <Icon icon="mdi:youtube" width="1.4rem" height="1.4rem" class="text-wine-plum-700" /> {t.youtube}
                </span>
                <label class="inline-flex items-center gap-3 cursor-pointer select-none">
                    <span class="font-sans text-sm text-carbon-black-600">{t.always}</span>
                    <input
                        type="checkbox"
                        role="switch"
                        checked={consent.youtubeAlways}
                        onchange={(e) => setYoutubeAlways(e.currentTarget.checked)}
                        class="peer sr-only"
                    />
                    <span class="relative w-11 h-6 rounded-full bg-carbon-black-200 peer-checked:bg-wine-plum-700 peer-focus-visible:ring-2 peer-focus-visible:ring-powder-blue-400 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"></span>
                </label>
            </div>
            <p class="font-sans font-light text-sm text-carbon-black-600 leading-relaxed">{t.youtubeDesc}</p>
        </div>

        <div class="mt-7 text-right">
            <button onclick={() => (privacyDialog.open = false)} class="px-7 py-2.5 rounded-full bg-wine-plum-800 text-white hover:bg-wine-plum-700 font-sans text-sm font-semibold tracking-wider uppercase transition-colors cursor-pointer">
                {t.close}
            </button>
        </div>
    </div>
</dialog>
