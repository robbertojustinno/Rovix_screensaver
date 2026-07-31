import { SETTINGS } from "../config/settings.js";
import { SpaceEngine } from "../engine/spaceEngine.js";
import { HudManager } from "../hud/hudManager.js";
import { AnomalyManager } from "../events/anomalyManager.js";

const hud = new HudManager({ settings: SETTINGS });
const scene = new SpaceEngine({ settings: SETTINGS });
const anomalies = new AnomalyManager({ hud, scene, settings: SETTINGS });

hud.init();
scene.init();

setTimeout(() => {
  document.getElementById("boot").classList.add("hide");
  anomalies.start();
}, 3200);

setTimeout(() => document.getElementById("boot")?.remove(), 5000);

document.addEventListener("dblclick", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "q") {
    document.body.innerHTML = "";
    document.body.style.background = "#000";
    setTimeout(() => window.close(), 100);
  }
});
