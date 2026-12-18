import { mount } from "svelte";
import "./app.css";
import Legal from "./Legal.svelte";

const target = document.getElementById("app")!;
const pages = ["impressum", "datenschutz", "newsletter"] as const;
type Page = (typeof pages)[number];
const page: Page = pages.includes(target.dataset.page as Page) ? (target.dataset.page as Page) : "datenschutz";

export default mount(Legal, { target, props: { page } });
