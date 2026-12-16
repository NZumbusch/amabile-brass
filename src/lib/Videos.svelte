<script lang="ts">
    import Icon from "@iconify/svelte/dist/OfflineIcon.svelte";
    import videoData from "../content/videos.json";
    import { consent, setYoutubeAlways, player, privacyDialog } from "./media.svelte";

    type Language = "de" | "en";
    let { lang }: { lang: Language } = $props();

    const CHANNEL_URL = "https://www.youtube.com/@AmabileBrass";

    // Featured video first, the others in the order they appear in the CMS.
    const videos = [...videoData.videos].sort((a, b) => Number(b.featured) - Number(a.featured));

    let selectedId = $state(videos[0]?.youtubeId);
    let playing = $state(false);
    let askConsent = $state(false);
    let rememberChoice = $state(false);
    /** Video the visitor agreed to load once (without "always load"). Other videos ask again. */
    let allowedOnceId = $state<string | null>(null);

    let current = $derived(videos.find(v => v.youtubeId === selectedId) ?? videos[0]);

    const text = {
        de: {
            title: "Videos",
            highlight: "Highlight",
            live: "Live-Mitschnitt",
            play: "Video abspielen",
            consentTitle: "Video von YouTube laden?",
            consentText: "Dieses Video wird von YouTube (Google Ireland Ltd.) bereitgestellt. Beim Abspielen werden Daten wie Ihre IP-Adresse an Google übertragen und ggf. Cookies gesetzt, auch in den USA.",
            load: "Video laden",
            remember: "YouTube-Videos immer laden",
            openOnYoutube: "Auf YouTube ansehen",
            settings: "Datenschutz-Einstellungen",
            more: "Weitere Videos auf YouTube",
        },
        en: {
            title: "Videos",
            highlight: "Highlight",
            live: "Live recording",
            play: "Play video",
            consentTitle: "Load video from YouTube?",
            consentText: "This video is provided by YouTube (Google Ireland Ltd.). Playing it transfers data such as your IP address to Google and may set cookies, including in the USA.",
            load: "Load video",
            remember: "Always load YouTube videos",
            openOnYoutube: "Watch on YouTube",
            settings: "Privacy settings",
            more: "More videos on YouTube",
        },
    };
    let t = $derived(text[lang]);

    function start() {
        if (consent.youtubeAlways || allowedOnceId === selectedId) {
            playing = true;
            askConsent = false;
        } else {
            askConsent = true;
        }
    }

    function select(id: string) {
        if (id !== selectedId) {
            selectedId = id;
            playing = false;
        }
        start();
    }

    function acceptConsent() {
        if (rememberChoice) setYoutubeAlways(true);
        else allowedOnceId = selectedId;
        askConsent = false;
        playing = true;
    }

    // Play requests from elsewhere on the page (e.g. a concert card).
    $effect(() => {
        if (player.request > 0 && player.selectedId) {
            const id = player.selectedId;
            // untracked: only react to new requests, not to our own state changes
            queueMicrotask(() => select(id));
        }
    });

    // Stop the embed if consent is withdrawn in the privacy settings.
    $effect(() => {
        if (!consent.youtubeAlways) {
            playing = false;
            allowedOnceId = null;
        }
    });

    const embedUrl = (id: string) =>
        `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
    const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
</script>

{#if current}
<section id="videos" class="py-24 md:py-36 px-6 md:px-24 bg-carbon-black-950 text-pale-oak-50">
    <div class="max-w-4xl mx-auto">
        <h2 class="font-serif text-4xl md:text-6xl mb-14 md:mb-16 text-center text-white reveal">{t.title}</h2>

        <!-- STAGE -->
        <div class="reveal">
            <div class="relative w-full aspect-video {askConsent ? 'min-h-[24rem] sm:min-h-0' : ''} rounded-xl overflow-hidden bg-black shadow-2xl ring-1 ring-white/10">
                {#if playing}
                    {#key current.youtubeId}
                    <iframe
                        class="absolute inset-0 w-full h-full"
                        src={embedUrl(current.youtubeId)}
                        title={current.title[lang]}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen
                    ></iframe>
                    {/key}
                {:else}
                    <img
                        src={current.poster}
                        alt=""
                        class="absolute inset-0 w-full h-full object-cover transition-all duration-500 {askConsent ? 'blur-md scale-105 opacity-40' : ''}"
                    />

                    {#if askConsent}
                        <!-- CONSENT PANEL -->
                        <div class="absolute inset-0 flex items-center justify-center p-6 bg-carbon-black-950/60">
                            <div class="max-w-lg text-center">
                                <Icon icon="mdi:youtube" class="mx-auto mb-3 text-white/80" width="2.5rem" height="2.5rem" />
                                <h3 class="font-serif text-2xl md:text-3xl text-white mb-3">{t.consentTitle}</h3>
                                <p class="font-sans font-light text-sm md:text-base text-pale-oak-100/90 leading-relaxed mb-6">{t.consentText}</p>
                                <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-5">
                                    <button onclick={acceptConsent} class="px-7 py-2.5 rounded-full bg-pale-oak-50 text-carbon-black-900 hover:bg-white font-sans text-sm font-semibold tracking-wider uppercase transition-colors cursor-pointer">
                                        {t.load}
                                    </button>
                                    <a href={watchUrl(current.youtubeId)} target="_blank" rel="noopener noreferrer" class="font-sans text-sm text-pale-oak-100/80 hover:text-white underline decoration-dotted underline-offset-4 inline-flex items-center gap-1">
                                        {t.openOnYoutube} <Icon icon="mdi:open-in-new" width="0.9rem" height="0.9rem" />
                                    </a>
                                </div>
                                <label class="inline-flex items-center gap-2 font-sans text-sm text-pale-oak-100/80 cursor-pointer select-none">
                                    <input type="checkbox" bind:checked={rememberChoice} class="w-4 h-4 accent-powder-blue-300" />
                                    {t.remember}
                                </label>
                            </div>
                        </div>
                    {:else}
                        <!-- POSTER -->
                        <button onclick={start} class="group absolute inset-0 w-full h-full cursor-pointer text-left" aria-label="{t.play}: {current.title[lang]}">
                            <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10"></div>
                            <span class="absolute inset-0 flex items-center justify-center">
                                <span class="flex items-center justify-center w-16 h-16 md:w-24 md:h-24 rounded-full border-2 border-white/80 bg-black/30 backdrop-blur-sm text-white group-hover:scale-110 group-hover:bg-white group-hover:text-carbon-black-900 transition-all duration-300 shadow-xl">
                                    <Icon icon="mdi:play" class="ml-1" width="2.5rem" height="2.5rem" />
                                </span>
                            </span>
                            <span class="absolute left-0 right-0 bottom-0 p-5 md:p-10">
                                <span class="block font-sans font-semibold text-powder-blue-200 text-[0.65rem] md:text-xs tracking-[0.25em] uppercase mb-1 md:mb-3">
                                    {current.featured ? t.highlight : t.live}
                                </span>
                                <span class="block font-serif text-2xl md:text-5xl text-white leading-tight">{current.title[lang]}</span>
                                <span class="block font-sans font-light text-sm md:text-lg text-pale-oak-100/90 mt-1 md:mt-2">{current.composer}</span>
                                {#if current.featured}
                                <span class="hidden sm:block font-sans font-light text-sm text-pale-oak-100/70 mt-2">{current.credit[lang]}</span>
                                {/if}
                            </span>
                        </button>
                    {/if}
                {/if}
            </div>
            {#if current.featured}
            <p class="sm:hidden mt-3 font-sans font-light text-sm text-pale-oak-100/70">{current.credit[lang]}</p>
            {/if}
        </div>

        <!-- THUMBNAILS -->
        {#if videos.length > 1}
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-8 md:mt-10 reveal reveal-delay-1">
            {#each videos as video}
                {@const active = video.youtubeId === current.youtubeId}
                <button onclick={() => select(video.youtubeId)} class="group self-start text-left cursor-pointer" aria-label="{t.play}: {video.title[lang]}">
                    <span class="relative block aspect-video rounded-lg overflow-hidden ring-2 transition-all duration-300 {active ? 'ring-powder-blue-300' : 'ring-transparent group-hover:ring-white/30'}">
                        <img src={video.poster} alt="" loading="lazy" class="w-full h-full object-cover transition-all duration-300 {active ? '' : 'opacity-70 group-hover:opacity-100'}" />
                        <span class="absolute inset-0 flex items-center justify-center">
                            <span class="flex items-center justify-center w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white">
                                <Icon icon="mdi:play" class="ml-0.5" width="1.3rem" height="1.3rem" />
                            </span>
                        </span>
                        {#if video.featured}
                        <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-pale-oak-50 text-carbon-black-900 font-sans text-[0.6rem] font-semibold tracking-wider uppercase">{t.highlight}</span>
                        {/if}
                    </span>
                    <span class="block mt-3 font-serif text-base md:text-lg leading-snug {active ? 'text-white' : 'text-pale-oak-100/80 group-hover:text-white'} transition-colors">{video.title[lang]}</span>
                    <span class="block font-sans font-light text-xs md:text-sm text-carbon-black-300">{video.composer}</span>
                </button>
            {/each}
        </div>
        {/if}

        <div class="mt-14 flex flex-col sm:flex-row items-center justify-center gap-6 reveal">
            <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-3 px-7 py-3 border-2 border-white/20 hover:border-white/60 hover:bg-white/5 rounded-full font-sans text-sm font-semibold tracking-wider uppercase transition-all duration-300">
                <Icon icon="mdi:youtube" width="1.4rem" height="1.4rem" /> {t.more}
            </a>
            <button onclick={() => (privacyDialog.open = true)} class="font-sans text-sm text-carbon-black-300 hover:text-white underline decoration-dotted underline-offset-4 transition-colors cursor-pointer">
                {t.settings}
            </button>
        </div>
    </div>
</section>
{/if}
