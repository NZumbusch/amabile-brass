// Shared by the page (App.svelte) and the build-time structured data (vite.config.ts).

export type Concert = {
    title: { de: string; en: string };
    location: { de: string; en: string };
    date: string;
    time: string;
    ticketUrl: string;
    mapUrl: string;
    videoId?: string;
    /** Optional text for the concert card and for search engines. */
    description?: { de?: string; en?: string };
    /** Optional admission as typed in the CMS: "frei", "Spende", "15", "12,50 €" … */
    price?: string;
    /** Optional date (yyyy-MM-dd) from which tickets are available. */
    ticketsFrom?: string;
};

export type Admission =
    | { kind: "free" }
    | { kind: "donation" }
    | { kind: "price"; amount: number }
    /** Free text shown as typed; amount = lowest price in it (for search engines), if any. */
    | { kind: "text"; text: string; amount?: number };

/** Reads the CMS "Eintritt" field. Empty → null (nothing is shown or sent). */
export function parseAdmission(raw?: string): Admission | null {
    const text = (raw ?? "").trim();
    if (!text) return null;
    const lower = text.toLowerCase();
    if (/^(frei|kostenlos|eintritt frei|free)\b/.test(lower)) return { kind: "free" };
    if (/spende|donation/.test(lower)) return { kind: "donation" };
    const plain = lower.match(/^(?:€\s*)?(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur|euro)?$/);
    if (plain) {
        const amount = Number(plain[1].replace(",", "."));
        return amount === 0 ? { kind: "free" } : { kind: "price", amount };
    }
    const amounts = (lower.match(/\d+(?:[.,]\d{1,2})?/g) ?? []).map((n) => Number(n.replace(",", ".")));
    return { kind: "text", text, amount: amounts.length ? Math.min(...amounts) : undefined };
}

export function admissionLabel(admission: Admission, lang: "de" | "en"): string {
    switch (admission.kind) {
        case "free":
            return lang === "de" ? "Eintritt frei" : "Free admission";
        case "donation":
            return lang === "de" ? "Eintritt frei – Spenden erbeten" : "Free admission – donations welcome";
        case "price": {
            const amount = new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", {
                style: "currency",
                currency: "EUR",
                minimumFractionDigits: Number.isInteger(admission.amount) ? 0 : 2,
            }).format(admission.amount);
            return lang === "de" ? `Eintritt: ${amount}` : `Admission: ${amount}`;
        }
        case "text":
            return lang === "de" ? `Eintritt: ${admission.text}` : `Admission: ${admission.text}`;
    }
}
