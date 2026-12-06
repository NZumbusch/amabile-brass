import { mount } from "svelte";
import "./app.css";
import Legal from "./Legal.svelte";

const target = document.getElementById("app")!;
const page = target.dataset.page === "impressum" ? "impressum" : "datenschutz";

export default mount(Legal, { target, props: { page } });
