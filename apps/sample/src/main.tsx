import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@jatassi/kit/tailwind.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { phoneQuery } from "@jatassi/kit";
import "./art/register";
import { App } from "./App";
import { installHooks } from "./harness/hooks";
import { onHarnessKey } from "./harness/keys";
import { startHarness } from "./harness/store";

startHarness(window.matchMedia(phoneQuery).matches);
installHooks();
window.addEventListener("keydown", onHarnessKey);

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element.");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
