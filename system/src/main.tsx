import "./kit/css/index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { phoneQuery } from "./kit";
import "./app/art/register";
import { App } from "./app/App";
import { installHooks } from "./app/harness/hooks";
import { onHarnessKey } from "./app/harness/keys";
import { startHarness } from "./app/harness/store";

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
