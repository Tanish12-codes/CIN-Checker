import { mountApp } from "./ui";

const root = document.getElementById("app");
if (!root) throw new Error('index.html must contain an element with id="app"');
mountApp(root);
