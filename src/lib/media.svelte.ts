// Shared state for embedded YouTube videos and the visitor's consent to load them.
// Nothing from YouTube is requested before the visitor agrees, either for a single
// video or permanently (stored in localStorage, never a cookie).

const STORAGE_KEY = "amabile-consent-v1";

function loadStoredConsent(): boolean {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}").youtube === true;
    } catch {
        return false;
    }
}

export const consent = $state({
    /** Visitor ticked "always load YouTube videos". */
    youtubeAlways: loadStoredConsent(),
});

export function setYoutubeAlways(value: boolean) {
    consent.youtubeAlways = value;
    try {
        if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify({ youtube: true }));
        else localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Storage unavailable (private mode etc.): consent then lasts for this page view only.
    }
}

/** Lets other parts of the page (e.g. a concert card) open a video in the player. */
export const player = $state({
    selectedId: null as string | null,
    /** Incremented on every external play request, so the player can react to it. */
    request: 0,
});

export function playVideo(youtubeId: string) {
    player.selectedId = youtubeId;
    player.request += 1;
    document.getElementById("videos")?.scrollIntoView({ behavior: "smooth" });
}

export const privacyDialog = $state({ open: false });
