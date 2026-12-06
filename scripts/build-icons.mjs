// Erzeugt src/lib/icons.json: nur die Icons, die die Seite wirklich nutzt.
// So werden Icons mit der Seite ausgeliefert und nicht zur Laufzeit von
// api.iconify.design geladen (keine Datenübertragung an Dritte).
// Neues Icon? In ICONS eintragen und `npm run icons` ausführen.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { getIcons } from "@iconify/utils";

const ICONS = {
    mdi: [
        "chevron-down", "map-marker-outline", "clock-outline", "email-outline",
        "play", "email-newsletter", "check-circle-outline", "alert-circle-outline",
        "arrow-left", "youtube",
    ],
    fa: ["youtube", "instagram"],
};

const require = createRequire(import.meta.url);
const collections = Object.entries(ICONS).map(([prefix, names]) => {
    const set = JSON.parse(readFileSync(require.resolve(`@iconify-json/${prefix}/icons.json`), "utf8"));
    const subset = getIcons(set, names, true);
    if (!subset) throw new Error(`Icons fehlen in ${prefix}: ${names.join(", ")}`);
    return subset;
});
writeFileSync(new URL("../src/lib/icons.json", import.meta.url), JSON.stringify(collections) + "\n");
console.log("src/lib/icons.json geschrieben");
