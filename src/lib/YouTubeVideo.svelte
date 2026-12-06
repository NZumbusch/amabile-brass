<script lang="ts">
    import Icon from "@iconify/svelte";

    let { id, title, thumb, lang }: { id: string; title: string; thumb: string; lang: "de" | "en" } = $props();

    let playing = $state(false);

    const text = {
        de: {
            play: "Video abspielen",
            notice: "Beim Abspielen wird eine Verbindung zu YouTube (Google) hergestellt.",
            privacy: "Datenschutz",
        },
        en: {
            play: "Play video",
            notice: "Playing the video connects to YouTube (Google).",
            privacy: "Privacy policy",
        },
    };
    let t = $derived(text[lang]);
</script>

<figure class="flex flex-col">
    <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-carbon-black-900 shadow-lg">
        {#if playing}
            <iframe
                class="absolute inset-0 w-full h-full"
                src="https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0"
                {title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
            ></iframe>
        {:else}
            <button
                type="button"
                onclick={() => (playing = true)}
                class="group absolute inset-0 w-full h-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-powder-blue-300"
                aria-label="{t.play}: {title}"
            >
                {#if thumb}
                    <img src={thumb} alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {/if}
                <span class="absolute inset-0 bg-carbon-black-950/40 group-hover:bg-carbon-black-950/25 transition-colors"></span>
                <span class="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-white">
                    <span class="flex items-center justify-center w-20 h-20 rounded-full bg-wine-plum-800/90 group-hover:bg-wine-plum-700 shadow-xl transition-colors">
                        <Icon icon="mdi:play" width="3rem" height="3rem" />
                    </span>
                    <span class="font-sans text-sm md:text-base font-medium tracking-wide [text-shadow:_0_1px_6px_rgb(0_0_0_/_90%)]">{t.play}</span>
                </span>
            </button>
        {/if}
    </div>
    <figcaption class="mt-4">
        <span class="block font-serif text-xl md:text-2xl text-carbon-black-800 leading-snug">{title}</span>
        {#if !playing}
            <span class="block mt-2 font-sans text-sm font-light text-carbon-black-500">
                {t.notice} <a href="/datenschutz/#youtube" class="underline underline-offset-2 hover:text-wine-plum-700">{t.privacy}</a>
            </span>
        {/if}
    </figcaption>
</figure>
