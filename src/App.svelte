<script lang="ts">
    import { onMount } from "svelte";
    import Icon from "@iconify/svelte/dist/OfflineIcon.svelte";
    import "./lib/icons";
    import concertsData from "./content/concerts.json";
    import biography from "./content/biography.json";
    import site from "./content/site.json";
    import Videos from "./lib/Videos.svelte";
    import Footer from "./lib/Footer.svelte";
    import Newsletter from "./lib/Newsletter.svelte";
    import legal from "./content/legal.json";
    import { playVideo } from "./lib/media.svelte";
    import { parseAdmission, admissionLabel, type Concert } from "./lib/concert";

    const socialMedia = [
        { icon: "fa:youtube", url: "https://www.youtube.com/@AmabileBrass", label: "YouTube" },
        { icon: "fa:instagram", url: "https://www.instagram.com/amabile.brass", label: "Instagram" }
    ];

    const allConcerts = concertsData.concerts as Concert[];

    type Language = 'de' | 'en';
    let lang = $state<Language>(typeof navigator !== 'undefined' && navigator.language.startsWith('en') ? 'en' : 'de');

    let showPast = $state(false);
    let futureLimit = $state(5);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const mappedConcerts = allConcerts.map(c => ({
        ...c,
        parsedDate: new Date(c.date),
        displayDate: c.date.split("-").reverse().map(Number).join("."),
        admission: parseAdmission(c.price)
    }));

    const futureConcerts = mappedConcerts
        .filter(c => c.parsedDate >= today)
        .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime());
        
    const pastConcerts = mappedConcerts
        .filter(c => c.parsedDate < today)
        .sort((a, b) => b.parsedDate.getTime() - a.parsedDate.getTime());
        
    let displayedFuture = $derived(futureConcerts.slice(0, futureLimit));
    let hasMoreFuture = $derived(futureLimit < futureConcerts.length);

    $effect(() => {
        // trigger effect on language change, or when concerts are toggled/paged
        void [lang, showPast, futureLimit];
        
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: "0px 0px -10% 0px" });

        document.querySelectorAll('.reveal:not(.active)').forEach(el => observer.observe(el));
        
        return () => observer.disconnect();
    });

    const scrollDown = () => {
        const bioSection = document.getElementById('biography');
        if (bioSection) {
            bioSection.scrollIntoView({ behavior: 'smooth' });
        }
    };
    
    const translations = {
        de: {
            subtitle: "Blechbläserquartett",
            navStart: "Start",
            biographyTitle: "Biografie",
            biographyText: biography.de,
            concertsTitle: "Konzerte",
            upcoming: "Demnächst",
            past: "Vergangen",
            tickets: "Tickets",
            moreDates: "Weitere Termine werden bald bekannt gegeben.",
            noConcertsTitle: "Aktuell keine öffentlichen Konzerte",
            noConcertsText: "Sie möchten Amabile Brass für Ihre Veranstaltung, Ihre Konzertreihe oder Ihren Gottesdienst gewinnen? Wir freuen uns auf Ihre Anfrage.",
            noConcertsButton: "Anfrage senden",
            enquirySubject: "Konzertanfrage",
            showPast: "Vergangene Konzerte anzeigen",
            hidePast: "Vergangene Konzerte ausblenden",
            showMore: "Mehr anzeigen",
            contactTitle: "Kontakt",
            contactDesc: "Haben Sie Interesse, uns für eine Veranstaltung zu buchen, oder möchten Sie einfach Hallo sagen? Wir würden uns freuen, von Ihnen zu hören!",
            followUs: "Folgen Sie uns",
            allRights: "Alle Rechte vorbehalten.",
            video: "Video",
            privacySettings: "Datenschutz-Einstellungen"
        },
        en: {
            subtitle: "Brass Quartet",
            navStart: "Start",
            biographyTitle: "Biography",
            biographyText: biography.en,
            concertsTitle: "Concerts",
            upcoming: "Upcoming",
            past: "Past",
            tickets: "Tickets",
            moreDates: "More dates to be announced soon.",
            noConcertsTitle: "No public concerts scheduled",
            noConcertsText: "Would you like to book Amabile Brass for your event, concert series or church service? We look forward to hearing from you.",
            noConcertsButton: "Send an enquiry",
            enquirySubject: "Concert enquiry",
            showPast: "Show past concerts",
            hidePast: "Hide past concerts",
            showMore: "Show more",
            contactTitle: "Get in touch",
            contactDesc: "Interested in booking us for an event, or just want to say hello? We would love to hear from you.",
            followUs: "Follow Us",
            allRights: "All rights reserved.",
            video: "Video",
            privacySettings: "Privacy settings"
        }
    };

    let t = $derived(translations[lang]);

    // Keep the page language in sync with the toggle (screen readers, translation tools).
    $effect(() => {
        document.documentElement.lang = lang;
    });
</script>

<main class="w-full min-h-screen text-carbon-black-900 selection:bg-powder-blue-200 selection:text-carbon-black-900 relative">
    
    <!-- Language Toggle -->
    <div class="absolute top-4 right-4 md:top-6 md:right-8 z-50 flex space-x-4 font-sans text-sm font-medium tracking-widest uppercase">
        <button onclick={() => lang = 'de'} class="transition-colors duration-300 {lang === 'de' ? 'text-white' : 'text-white/50 hover:text-white/80'}">DE</button>
        <span class="text-white/30">|</span>
        <button onclick={() => lang = 'en'} class="transition-colors duration-300 {lang === 'en' ? 'text-white' : 'text-white/50 hover:text-white/80'}">EN</button>
    </div>

    <!-- HERO SECTION -->
    <section id="hero" class="relative w-full h-[65svh] md:h-[100svh] flex flex-col justify-center items-center overflow-hidden bg-carbon-black-950">
        <!-- Background Image -->
        <div class="absolute inset-0 z-0">
            <img src={site.coverImage} alt="Amabile Brass" fetchpriority="high" class="w-full h-full object-cover object-[50%_25%] opacity-100" />
            <!-- Radial gradient only behind the text so the edges remain untouched -->
            <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.6)_0%,transparent_70%)]"></div>
        </div>
        
        <!-- Header Content -->
        <div class="relative z-10 flex flex-col items-center justify-center text-center px-4 mt-8 reveal">
            <h1 class="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tight text-white mb-6 [text-shadow:_0_10px_40px_rgb(0_0_0_/_80%),_0_2px_15px_rgb(0_0_0_/_70%),_0_0px_5px_rgb(0_0_0_/_60%)]">
                Amabile Brass
            </h1>
            <p class="font-sans text-sm sm:text-lg md:text-xl font-medium text-white tracking-[0.4em] uppercase [text-shadow:_0_4px_15px_rgb(0_0_0_/_100%),_0_1px_4px_rgb(0_0_0_/_100%),_0_0px_2px_rgb(0_0_0_/_100%)]">
                {t.subtitle}
            </p>
        </div>

        <!-- Scroll Down Icon -->
        <button onclick={scrollDown} aria-label={lang === 'de' ? 'Nach unten scrollen' : 'Scroll down'} class="absolute bottom-12 z-20 text-white hover:scale-110 animate-bounce cursor-pointer p-4 focus:outline-none reveal reveal-delay-1 [filter:_drop-shadow(0_4px_10px_rgba(0,0,0,0.5))]">
            <Icon icon="mdi:chevron-down" width="3.5rem" height="3.5rem" />
        </button>
    </section>

    <!-- BIOGRAPHY SECTION -->
    <section id="biography" class="py-24 md:py-36 px-8 md:px-24 bg-pale-oak-50">
        <div class="max-w-3xl mx-auto flex flex-col items-center text-center">
            <h2 class="font-serif text-4xl md:text-6xl mb-14 text-carbon-black-800 reveal">{t.biographyTitle}</h2>
            <div class="font-sans text-lg md:text-xl font-light leading-relaxed text-carbon-black-700 space-y-8">
                {#each t.biographyText as paragraph, i}
                    <p class="reveal">{paragraph}</p>
                {/each}
            </div>
        </div>
    </section>

    <!-- VIDEO SECTION -->
    <Videos {lang} />

    <!-- CONCERT DATES SECTION -->
    <section id="concerts" class="py-24 md:py-36 px-8 md:px-24 bg-powder-blue-50">
        <div class="max-w-4xl mx-auto">
            <h2 class="font-serif text-4xl md:text-6xl mb-16 text-center text-carbon-black-800 reveal">{t.concertsTitle}</h2>
            <div class="flex flex-col space-y-6">
                {#each displayedFuture as concert}
                <div class="reveal group flex flex-col md:flex-row justify-between items-start md:items-center p-8 md:p-10 bg-white border border-powder-blue-100 rounded-xl hover:shadow-xl hover:border-powder-blue-300 transition-all duration-300 gap-6">
                    <div class="flex flex-col flex-1 w-full md:pr-8">
                        <span class="font-sans font-semibold text-powder-blue-600 text-xs tracking-[0.2em] uppercase mb-3 block">{t.upcoming}</span>
                        <h3 class="font-serif text-2xl md:text-3xl text-carbon-black-900 mb-3 group-hover:text-wine-plum-600 transition-colors leading-snug">{concert.title[lang]}</h3>
                        {#if concert.description?.[lang] || concert.description?.de}
                        <p class="font-sans font-light text-carbon-black-600 text-sm md:text-base leading-relaxed mb-4">{concert.description?.[lang] || concert.description?.de}</p>
                        {/if}
                        <p class="font-sans font-light text-carbon-black-500 flex items-start sm:items-center mt-auto text-sm md:text-base">
                            <Icon icon="mdi:map-marker-outline" class="mr-2 mt-0.5 sm:mt-0 shrink-0" width="1.2rem" height="1.2rem" /> 
                            {#if concert.mapUrl}
                            <a href={concert.mapUrl} target="_blank" rel="noopener noreferrer" title="Google Maps" class="hover:text-wine-plum-600 underline decoration-dotted decoration-carbon-black-300 underline-offset-4 transition-colors">{concert.location[lang]}</a>
                            {:else}
                            <span>{concert.location[lang]}</span>
                            {/if}
                        </p>
                        {#if concert.admission}
                        <p class="font-sans font-light text-carbon-black-500 flex items-start sm:items-center mt-2 text-sm md:text-base">
                            <Icon icon="mdi:ticket-outline" class="mr-2 mt-0.5 sm:mt-0 shrink-0" width="1.2rem" height="1.2rem" />
                            <span>{admissionLabel(concert.admission, lang)}</span>
                        </p>
                        {/if}
                    </div>
                    <div class="flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end w-full md:w-auto shrink-0 md:pl-10 md:border-l border-t md:border-t-0 border-powder-blue-100 pt-6 md:pt-0">
                        <div class="flex flex-col md:items-end">
                            <span class="font-sans text-xl md:text-2xl font-medium text-carbon-black-800">{concert.displayDate}</span>
                            <span class="font-sans font-light text-carbon-black-500 md:mt-2 flex items-center">
                                <Icon icon="mdi:clock-outline" class="mr-2" /> {concert.time}
                            </span>
                        </div>
                        {#if concert.ticketUrl}
                        <a href={concert.ticketUrl} target="_blank" rel="noopener noreferrer" class="ml-4 md:ml-0 md:mt-6 px-6 py-2 border-2 border-wine-plum-800 text-wine-plum-800 hover:bg-wine-plum-800 hover:text-white rounded-full font-sans text-sm font-semibold tracking-wider uppercase transition-colors duration-300">
                            {t.tickets}
                        </a>
                        {/if}
                    </div>
                </div>
                {/each}
            </div>
            
            {#if hasMoreFuture}
            <div class="mt-12 text-center reveal">
                <button onclick={() => futureLimit += 5} class="px-8 py-3 border-2 border-powder-blue-200 text-carbon-black-700 hover:bg-powder-blue-100 hover:border-powder-blue-300 rounded-full font-sans text-sm font-semibold tracking-wider uppercase transition-all duration-300 shadow-sm cursor-pointer">
                    {t.showMore}
                </button>
            </div>
            {/if}

            <div class="{futureConcerts.length === 0 ? '' : 'mt-16'} text-center reveal flex flex-col items-center">
                {#if futureConcerts.length === 0}
                <!-- No upcoming concerts: invite organisers to get in touch instead of showing an empty calendar -->
                <div class="w-full mb-12 p-8 md:p-12 bg-white border border-powder-blue-100 rounded-xl flex flex-col items-center">
                    <Icon icon="mdi:calendar-star" class="text-powder-blue-500 mb-5" width="2.5rem" height="2.5rem" />
                    <h3 class="font-serif text-2xl md:text-3xl text-carbon-black-900 mb-4 leading-snug">{t.noConcertsTitle}</h3>
                    <p class="font-sans font-light text-carbon-black-600 text-base md:text-lg leading-relaxed max-w-xl mb-8">{t.noConcertsText}</p>
                    <a href="mailto:info@amabilebrass.de?subject={encodeURIComponent(t.enquirySubject)}" class="inline-flex items-center gap-2 px-7 py-3 bg-wine-plum-800 text-white hover:bg-wine-plum-700 rounded-full font-sans text-sm font-semibold tracking-wider uppercase transition-colors duration-300 shadow-sm">
                        <Icon icon="mdi:email-outline" width="1.2rem" height="1.2rem" /> {t.noConcertsButton}
                    </a>
                </div>
                {:else}
                <p class="font-sans font-light text-carbon-black-500 italic mb-8">{t.moreDates}</p>
                {/if}
                {#if pastConcerts.length > 0}
                <button onclick={() => showPast = !showPast} class="px-6 py-2 border border-carbon-black-200 text-carbon-black-500 hover:text-carbon-black-800 hover:bg-white hover:border-carbon-black-300 rounded-full font-sans text-sm font-medium transition-all duration-300 shadow-sm cursor-pointer">
                    {showPast ? t.hidePast : t.showPast}
                </button>
                {/if}
            </div>

            {#if showPast}
            <div class="flex flex-col space-y-6 mt-8">
                {#each pastConcerts as concert}
                <div class="reveal opacity-60 group flex flex-col md:flex-row justify-between items-start md:items-center p-8 md:p-10 bg-white/50 border border-powder-blue-50 rounded-xl hover:opacity-100 hover:border-powder-blue-200 hover:bg-white transition-all duration-300 gap-6">
                    <div class="flex flex-col flex-1 w-full md:pr-8">
                        <span class="font-sans font-semibold text-carbon-black-400 text-xs tracking-[0.2em] uppercase mb-3 block">{t.past}</span>
                        <h3 class="font-serif text-2xl md:text-3xl text-carbon-black-700 mb-3 leading-snug group-hover:text-carbon-black-900 transition-colors">{concert.title[lang]}</h3>
                        <p class="font-sans font-light text-carbon-black-500 flex items-start sm:items-center mt-auto text-sm md:text-base">
                            <Icon icon="mdi:map-marker-outline" class="mr-2 mt-0.5 sm:mt-0 shrink-0" width="1.2rem" height="1.2rem" /> 
                            {#if concert.mapUrl}
                            <a href={concert.mapUrl} target="_blank" rel="noopener noreferrer" title="Google Maps" class="hover:text-wine-plum-600 underline decoration-dotted decoration-carbon-black-300 underline-offset-4 transition-colors">{concert.location[lang]}</a>
                            {:else}
                            <span>{concert.location[lang]}</span>
                            {/if}
                        </p>
                    </div>
                    <div class="flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end w-full md:w-auto shrink-0 md:pl-10 md:border-l border-t md:border-t-0 border-powder-blue-100 pt-6 md:pt-0">
                        <div class="flex flex-col md:items-end">
                            <span class="font-sans text-xl md:text-2xl font-medium text-carbon-black-500 group-hover:text-carbon-black-700 transition-colors">{concert.displayDate}</span>
                            <span class="font-sans font-light text-carbon-black-400 group-hover:text-carbon-black-500 md:mt-2 flex items-center transition-colors">
                                <Icon icon="mdi:clock-outline" class="mr-2" /> {concert.time}
                            </span>
                        </div>
                        {#if concert.videoId}
                        <button onclick={() => playVideo(concert.videoId!)} class="ml-4 md:ml-0 md:mt-6 inline-flex items-center gap-1.5 px-5 py-2 border-2 border-wine-plum-800 text-wine-plum-800 hover:bg-wine-plum-800 hover:text-white rounded-full font-sans text-sm font-semibold tracking-wider uppercase transition-colors duration-300 cursor-pointer">
                            <Icon icon="mdi:play" width="1.1rem" height="1.1rem" /> {t.video}
                        </button>
                        {/if}
                    </div>
                </div>
                {/each}
            </div>
            {/if}

            <Newsletter formUrl={site.newsletterFormUrl} email={legal.email} {lang} />
        </div>
    </section>

    <!-- CONTACT SECTION -->
    <section id="contact" class="py-24 md:py-36 px-8 md:px-24 bg-wine-plum-900 text-pale-oak-50">
        <div class="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-16">
            <div class="flex flex-col max-w-lg reveal">
                <h2 class="font-serif text-4xl md:text-6xl mb-8 text-white">{t.contactTitle}</h2>
                <p class="font-sans font-light text-lg md:text-xl text-pale-oak-100 leading-relaxed mb-10 opacity-90">
                    {t.contactDesc}
                </p>
                <a href="mailto:info@amabilebrass.de" class="group inline-flex items-center space-x-4 font-sans text-xl md:text-2xl font-light hover:text-pale-oak-300 transition-colors">
                    <div class="p-4 bg-wine-plum-800 rounded-full group-hover:bg-wine-plum-700 transition-colors shadow-lg">
                        <Icon icon="mdi:email-outline" width="2rem" height="2rem" />
                    </div>
                    <span>info@amabilebrass.de</span>
                </a>
            </div>
            
            <div class="flex flex-col space-y-8 md:pl-20 md:border-l border-wine-plum-700 reveal reveal-delay-1">
                <h3 class="font-serif text-3xl text-white mb-2">{t.followUs}</h3>
                <div class="flex flex-row space-x-6">
                    {#each socialMedia as media}
                        <a href={media.url} target="_blank" rel="noopener noreferrer" aria-label={media.label} class="flex items-center justify-center w-16 h-16 rounded-full border border-wine-plum-700 bg-wine-plum-800 text-pale-oak-200 hover:bg-pale-oak-200 hover:text-wine-plum-900 hover:border-pale-oak-200 transition-all duration-300 shadow-lg hover:shadow-xl">
                            <Icon icon={media.icon} width="1.8rem" height="1.8rem" />
                        </a>
                    {/each}
                </div>
            </div>
        </div>
    </section>
    
    <!-- FOOTER -->
    <Footer {lang} />
</main>
