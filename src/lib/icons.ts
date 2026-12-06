import { addCollection, type IconifyJSON } from "@iconify/svelte";
import collections from "./icons.json";

// Icons lokal registrieren (siehe scripts/build-icons.mjs).
for (const collection of collections as unknown as IconifyJSON[]) addCollection(collection);
