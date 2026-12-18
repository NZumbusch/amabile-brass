<script lang="ts">
    import Icon from "@iconify/svelte/dist/OfflineIcon.svelte";

    let { formUrl, email: contactEmail, lang }: { formUrl: string; email: string; lang: "de" | "en" } = $props();

    let address = $state("");
    let honeypot = $state("");
    let status = $state<"idle" | "sending" | "success" | "error">("idle");
    let errorMessage = $state("");

    const text = {
        de: {
            title: "Keine Konzerte verpassen",
            desc: "Wir schicken Ihnen unsere neuen Konzerttermine per E-Mail – nur ein paar Mal im Jahr, ganz ohne Instagram oder Facebook. Die Abmeldung ist jederzeit mit einem Klick möglich.",
            label: "Ihre E-Mail-Adresse",
            placeholder: "name@beispiel.de",
            submit: "Anmelden",
            sending: "Wird gesendet …",
            successTitle: "Fast geschafft!",
            success: "Wir haben Ihnen gerade eine E-Mail geschickt. Bitte öffnen Sie diese und klicken Sie auf den Bestätigungslink. Erst dann ist die Anmeldung abgeschlossen. (Bitte schauen Sie ggf. auch im Spam-Ordner nach.)",
            error: "Das hat leider nicht geklappt. Bitte prüfen Sie die E-Mail-Adresse oder versuchen Sie es später noch einmal.",
            legal: "Mit der Anmeldung willigen Sie ein, dass wir Ihnen Informationen zu unseren Konzerten per E-Mail senden. Der Versand erfolgt über Brevo. Details, auch zur Erfolgsmessung, finden Sie in der",
            privacy: "Datenschutzerklärung",
            fallback: "Schreiben Sie uns einfach eine kurze E-Mail mit dem Betreff „Newsletter“ – wir nehmen Sie gerne in unseren E-Mail-Verteiler auf.",
            fallbackButton: "E-Mail schreiben",
            mailSubject: "Newsletter",
            mailBody: "Bitte nehmen Sie mich in Ihren E-Mail-Verteiler für Konzerttermine auf.",
        },
        en: {
            title: "Never miss a concert",
            desc: "We will send you our new concert dates by email – just a few times a year, no Instagram or Facebook needed. You can unsubscribe at any time with one click.",
            label: "Your email address",
            placeholder: "name@example.com",
            submit: "Subscribe",
            sending: "Sending …",
            successTitle: "Almost done!",
            success: "We have just sent you an email. Please open it and click the confirmation link to complete your subscription. (Please also check your spam folder.)",
            error: "Something went wrong. Please check your email address or try again later.",
            legal: "By subscribing you agree to receive information about our concerts by email. Emails are sent via Brevo. For details, including performance tracking, see our",
            privacy: "privacy policy",
            fallback: "Simply send us a short email with the subject “Newsletter” and we will add you to our mailing list.",
            fallbackButton: "Write an email",
            mailSubject: "Newsletter",
            mailBody: "Please add me to your mailing list for concert dates.",
        },
    };
    let t = $derived(text[lang]);
    let mailto = $derived(`mailto:${contactEmail}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(t.mailBody)}`);

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        if (status === "sending") return;
        status = "sending";
        errorMessage = "";

        // Gleiche Felder wie das Einbettungsformular von Brevo.
        const data = new FormData();
        data.append("EMAIL", address.trim());
        data.append("email_address_check", honeypot);
        data.append("locale", lang);
        data.append("isAjax", "1");

        try {
            const res = await fetch(formUrl, { method: "POST", body: data });
            const json = await res.json().catch(() => null);
            if (res.ok && (json === null || json.success !== false)) {
                status = "success";
            } else {
                status = "error";
                errorMessage = (json && typeof json.message === "string" && json.message) || "";
            }
        } catch {
            // Liest der Browser die Antwort wegen CORS nicht, wurde die Anmeldung
            // trotzdem abgeschickt. Brevo schickt dann die Bestätigungs-E-Mail.
            status = navigator.onLine === false ? "error" : "success";
        }
    }
</script>

<div id="newsletter" class="reveal scroll-mt-8 mt-20 p-6 sm:p-8 md:p-12 bg-white border-2 border-wine-plum-100 rounded-2xl shadow-sm">
    <div class="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
        <div class="hidden md:flex shrink-0 items-center justify-center w-20 h-20 rounded-full bg-wine-plum-50 text-wine-plum-800">
            <Icon icon="mdi:email-newsletter" width="2.5rem" height="2.5rem" />
        </div>
        <div class="flex-1 w-full">
            <h3 class="font-serif text-3xl md:text-4xl text-carbon-black-900 mb-4">{t.title}</h3>
            <p class="font-sans text-lg md:text-xl font-light leading-relaxed text-carbon-black-700 mb-8">{t.desc}</p>

            {#if !formUrl}
                <p class="font-sans text-lg font-light leading-relaxed text-carbon-black-700 mb-6">{t.fallback}</p>
                <a href={mailto} class="inline-flex items-center gap-3 px-8 py-4 bg-wine-plum-800 hover:bg-wine-plum-700 text-white rounded-full font-sans text-lg font-semibold transition-colors shadow-md">
                    <Icon icon="mdi:email-outline" width="1.5rem" height="1.5rem" />
                    {t.fallbackButton}
                </a>
            {:else if status === "success"}
                <div class="flex gap-4 p-6 rounded-xl bg-powder-blue-50 border border-powder-blue-200" role="status" aria-live="polite">
                    <Icon icon="mdi:check-circle-outline" class="shrink-0 text-powder-blue-600" width="2.2rem" height="2.2rem" />
                    <div>
                        <p class="font-sans text-xl font-semibold text-carbon-black-900 mb-2">{t.successTitle}</p>
                        <p class="font-sans text-lg font-light leading-relaxed text-carbon-black-700">{t.success}</p>
                    </div>
                </div>
            {:else}
                <form onsubmit={submit} class="flex flex-col gap-4">
                    <label for="newsletter-email" class="font-sans text-lg font-medium text-carbon-black-800">{t.label}</label>
                    <div class="flex flex-col sm:flex-row gap-4">
                        <input
                            id="newsletter-email"
                            type="email"
                            name="EMAIL"
                            required
                            autocomplete="email"
                            inputmode="email"
                            placeholder={t.placeholder}
                            bind:value={address}
                            class="flex-1 min-w-0 px-5 py-4 text-lg md:text-xl font-sans border-2 border-carbon-black-200 rounded-xl bg-white text-carbon-black-900 placeholder:text-carbon-black-300 focus:outline-none focus:border-wine-plum-600 focus:ring-4 focus:ring-wine-plum-100 transition"
                        />
                        <button
                            type="submit"
                            disabled={status === "sending"}
                            class="px-8 py-4 bg-wine-plum-800 hover:bg-wine-plum-700 disabled:opacity-60 text-white rounded-xl font-sans text-lg md:text-xl font-semibold transition-colors shadow-md cursor-pointer"
                        >
                            {status === "sending" ? t.sending : t.submit}
                        </button>
                    </div>
                    <!-- Spam-Schutz: für Menschen unsichtbar, Bots füllen es aus -->
                    <input type="text" name="email_address_check" tabindex="-1" autocomplete="off" aria-hidden="true" bind:value={honeypot} class="absolute -left-[9999px] w-px h-px opacity-0" />
                    {#if status === "error"}
                        <p class="flex items-start gap-2 font-sans text-lg text-blushed-brick-700" role="alert">
                            <Icon icon="mdi:alert-circle-outline" class="shrink-0 mt-1" width="1.3rem" height="1.3rem" />
                            <span>{errorMessage || t.error}</span>
                        </p>
                    {/if}
                    <p class="font-sans text-sm md:text-base font-light leading-relaxed text-carbon-black-500">
                        {t.legal} <a href="/datenschutz/#newsletter" class="underline underline-offset-2 hover:text-wine-plum-700">{t.privacy}</a>.
                    </p>
                </form>
            {/if}
        </div>
    </div>
</div>
