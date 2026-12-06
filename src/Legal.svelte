<script lang="ts">
    import Icon from "@iconify/svelte";
    import "./lib/icons";
    import Footer from "./lib/Footer.svelte";
    import legal from "./content/legal.json";
    import site from "./content/site.json";

    let { page }: { page: "impressum" | "datenschutz" } = $props();

    const newsletterActive = !!site.newsletterFormUrl;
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
                <h1>Datenschutzerklärung</h1>
                <p class="text-base text-carbon-black-500">Stand: {legal.privacyUpdated}</p>

                <p>
                    Der Schutz Ihrer Daten ist uns wichtig. Diese Website kommt ohne Cookies, ohne Tracking und ohne Analyse-Tools aus.
                    Schriften und Symbole werden von unserem eigenen Webserver geladen. Im Folgenden erklären wir, welche Daten
                    dennoch verarbeitet werden und welche Rechte Sie haben.
                </p>

                <h2>1. Verantwortlicher</h2>
                <p>{@render address()}</p>
                <p>{@render contact()}</p>

                <h2>2. Hosting und Server-Logfiles</h2>
                <p>
                    Diese Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street,
                    San Francisco, CA 94107, USA. Beim Aufruf der Website verarbeitet GitHub technisch notwendige Daten, insbesondere
                    Ihre IP-Adresse, Datum und Uhrzeit des Abrufs, die aufgerufene Seite sowie Browser- und Betriebssysteminformationen.
                    Dies ist erforderlich, um die Website auszuliefern und die Sicherheit des Angebots zu gewährleisten.
                </p>
                <p>
                    Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt in der zuverlässigen und sicheren
                    Bereitstellung der Website. Die Daten können in die USA übermittelt werden. GitHub ist nach dem EU-US Data Privacy
                    Framework zertifiziert, für das die EU-Kommission einen Angemessenheitsbeschluss (Art. 45 DSGVO) erlassen hat.
                    Weitere Informationen: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a>.
                </p>

                <h2>3. Kontakt per E-Mail</h2>
                <p>
                    Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre E-Mail-Adresse, Ihren Namen (sofern angegeben) und den Inhalt
                    Ihrer Nachricht, um Ihre Anfrage zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit es um eine
                    Buchung oder einen Vertrag geht, ansonsten Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung von
                    Anfragen). Wir löschen die Daten, sobald sie nicht mehr erforderlich sind, sofern keine gesetzlichen
                    Aufbewahrungspflichten bestehen.
                </p>

                <h2 id="newsletter">4. Newsletter</h2>
                {#if newsletterActive}
                    <p>
                        Wenn Sie sich für unseren Newsletter anmelden, informieren wir Sie per E-Mail über unsere Konzerte und Neuigkeiten
                        des Ensembles. Für die Anmeldung benötigen wir nur Ihre E-Mail-Adresse.
                    </p>
                    <p>
                        <strong>Double-Opt-in:</strong> Nach der Anmeldung erhalten Sie eine E-Mail mit einem Bestätigungslink. Erst nach
                        Ihrer Bestätigung werden Sie in den Verteiler aufgenommen. So stellen wir sicher, dass sich niemand mit einer
                        fremden E-Mail-Adresse anmelden kann. Wir speichern dabei den Zeitpunkt der Anmeldung und der Bestätigung sowie die
                        IP-Adresse, um die Anmeldung nachweisen zu können.
                    </p>
                    <p>
                        <strong>Versanddienstleister:</strong> Für den Newsletter nutzen wir Brevo, einen Dienst der Brevo SAS
                        (ehemals Sendinblue), 106 boulevard Haussmann, 75008 Paris, Frankreich. Brevo speichert Ihre E-Mail-Adresse und
                        die Anmeldedaten in unserem Auftrag auf Servern in der Europäischen Union. Mit Brevo besteht ein Vertrag zur
                        Auftragsverarbeitung nach Art. 28 DSGVO. Weitere Informationen:
                        <a href="https://www.brevo.com/de/legal/privacypolicy/" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Brevo</a>.
                    </p>
                    <p>
                        <strong>Erfolgsmessung:</strong> Unsere Newsletter können technische Mittel enthalten, mit denen Brevo erfasst,
                        ob eine E-Mail geöffnet und welche Links angeklickt wurden. Wir nutzen diese Informationen nur in
                        zusammengefasster Form, um unseren Newsletter zu verbessern. Wenn Sie dies nicht wünschen, können Sie den
                        Newsletter abbestellen.
                    </p>
                    <p>
                        <strong>Rechtsgrundlage und Widerruf:</strong> Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).
                        Sie können die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen, über den Abmeldelink in jeder
                        Newsletter-E-Mail oder per Nachricht an <a href="mailto:{legal.email}">{legal.email}</a>. Nach der Abmeldung
                        löschen wir Ihre Daten aus dem Verteiler. Ihre E-Mail-Adresse kann in einer Sperrliste gespeichert bleiben, damit
                        Sie keine weiteren Newsletter erhalten (Art. 6 Abs. 1 lit. f DSGVO).
                    </p>
                {:else}
                    <p>
                        Wenn Sie uns per E-Mail bitten, Sie über unsere Konzerte zu informieren, speichern wir Ihre E-Mail-Adresse
                        (und ggf. Ihren Namen) in unserem E-Mail-Verteiler. Rechtsgrundlage ist Ihre Einwilligung
                        (Art. 6 Abs. 1 lit. a DSGVO). Sie können sie jederzeit per Nachricht an
                        <a href="mailto:{legal.email}">{legal.email}</a> widerrufen; wir löschen Ihre Adresse dann aus dem Verteiler.
                    </p>
                {/if}

                <h2 id="youtube">5. YouTube-Videos</h2>
                <p>
                    Auf unserer Website binden wir Videos unseres YouTube-Kanals ein. Anbieter ist die Google Ireland Limited,
                    Gordon House, Barrow Street, Dublin 4, Irland. Die Videos werden erst geladen, wenn Sie aktiv auf
                    „Video abspielen“ klicken. Vorher findet keine Verbindung zu YouTube statt; die Vorschaubilder liegen auf unserem
                    eigenen Server.
                </p>
                <p>
                    Erst nach dem Klick wird eine Verbindung zu den Servern von YouTube aufgebaut. Dabei werden insbesondere Ihre
                    IP-Adresse und Informationen über das abgespielte Video an YouTube übermittelt; YouTube kann Informationen auf Ihrem
                    Gerät speichern. Wir verwenden dabei den erweiterten Datenschutzmodus (youtube-nocookie.com). Es ist nicht
                    ausgeschlossen, dass Daten an Google LLC in den USA übermittelt werden. Google ist nach dem EU-US Data Privacy
                    Framework zertifiziert.
                </p>
                <p>
                    Rechtsgrundlage ist Ihre Einwilligung durch den Klick auf das Video (Art. 6 Abs. 1 lit. a DSGVO und
                    § 25 Abs. 1 TDDDG). Die Einwilligung gilt nur für das jeweilige Video und den aktuellen Seitenaufruf.
                    Weitere Informationen: <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>.
                </p>

                <h2>6. Links zu anderen Websites</h2>
                <p>
                    Unsere Website enthält einfache Links zu Instagram, YouTube, Google Maps und Ticketanbietern. Dabei handelt es sich
                    nicht um eingebettete Inhalte: Daten werden an diese Anbieter erst übertragen, wenn Sie einen Link anklicken und deren
                    Website besuchen. Dort gelten die Datenschutzbestimmungen des jeweiligen Anbieters.
                </p>

                <h2>7. Ihre Rechte</h2>
                <p>Sie haben jederzeit das Recht auf</p>
                <ul>
                    <li>Auskunft über Ihre bei uns gespeicherten Daten (Art. 15 DSGVO),</li>
                    <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
                    <li>Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
                    <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
                    <li>Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).</li>
                </ul>
                <p>
                    <strong>Widerspruchsrecht:</strong> Soweit wir Daten auf Grundlage berechtigter Interessen verarbeiten
                    (Art. 6 Abs. 1 lit. f DSGVO), können Sie dieser Verarbeitung aus Gründen, die sich aus Ihrer besonderen Situation
                    ergeben, jederzeit widersprechen (Art. 21 DSGVO).
                </p>
                <p>
                    Für all diese Anliegen genügt eine formlose Nachricht an <a href="mailto:{legal.email}">{legal.email}</a>.
                    Außerdem haben Sie das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO),
                    zum Beispiel bei der Behörde des Bundeslandes, in dem Sie wohnen.
                </p>

                <h2>8. Verschlüsselung</h2>
                <p>
                    Diese Website nutzt eine SSL/TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie an „https://“ und
                    dem Schloss-Symbol in der Adresszeile Ihres Browsers.
                </p>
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
