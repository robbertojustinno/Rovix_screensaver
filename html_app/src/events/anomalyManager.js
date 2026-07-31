import { EVENT_CATALOG } from "./eventCatalog.js";

export class AnomalyManager {
  constructor({ hud, scene, settings }) {
    this.hud = hud;
    this.scene = scene;
    this.settings = settings;
    this.active = [];
    this.timer = null;
  }

  start() {
    this.scheduleNext();
  }

  scheduleNext() {
    const delay = this.random(this.settings.anomalyIntervalMin, this.settings.anomalyIntervalMax);
    this.timer = setTimeout(() => {
      this.spawn();
      this.scheduleNext();
    }, delay);
  }

  spawn() {
    const template = EVENT_CATALOG[Math.floor(Math.random() * EVENT_CATALOG.length)];
    const event = {
      ...template,
      id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      x: this.random(26, 74),
      y: this.random(18, 72),
      createdAt: Date.now()
    };

    this.active.push(event);
    this.hud.showAnomaly(event);
    this.scene.highlightAnomaly(event);
    this.hud.setCriticalState(this.active.length);

    setTimeout(() => this.resolve(event.id), this.random(9000, 15000));
  }

  resolve(id) {
    const event = this.active.find(item => item.id === id);
    if (!event) return;

    this.active = this.active.filter(item => item.id !== id);
    this.hud.resolveAnomaly(event);
    this.scene.removeHighlight(id);
    this.hud.setCriticalState(this.active.length);
  }

  random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
