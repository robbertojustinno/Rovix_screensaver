export class HudManager {
  constructor({ settings }) {
    this.settings = settings;
    this.log = [];
    this.anomalyCards = new Map();
    this.protocolCells = [...document.querySelectorAll(".protocol")];
  }

  init() {
    this.startClock();
    this.startTelemetry();
    this.startOrbitalMap();
    this.startWaveform();
    this.addLog("Sistema iniciado", "normal");
    this.addLog("Sensores orbitais online", "normal");
    this.addLog("Varredura espacial iniciada", "cyan");
    this.addLog("Todos os sistemas nominais", "normal");
  }

  showAnomaly(event) {
    const card = document.createElement("article");
    card.className = `target-card ${event.color}`;
    card.style.left = `${event.x}%`;
    card.style.top = `${event.y}%`;
    card.innerHTML = `
      <strong>${event.title}</strong>
      <span>${event.level}</span>
      ${event.details.map(item => `<small>${item}</small>`).join("")}
    `;
    document.getElementById("target-layer").appendChild(card);
    this.anomalyCards.set(event.id, card);

    const activeItem = document.createElement("div");
    activeItem.id = `active-${event.id}`;
    activeItem.className = `active-item ${event.color}`;
    activeItem.textContent = event.title;
    document.getElementById("active-anomalies").appendChild(activeItem);

    this.addLog(`${event.title} — ${event.level}`, event.color);
    document.getElementById("guardian-message").textContent = `${event.title}: ANALISANDO...`;
    this.setProtocol(event.type === "unknown" ? 2 : 3);
  }

  resolveAnomaly(event) {
    const card = this.anomalyCards.get(event.id);
    if (card) {
      card.classList.add("resolving");
      setTimeout(() => card.remove(), 700);
      this.anomalyCards.delete(event.id);
    }

    document.getElementById(`active-${event.id}`)?.remove();
    this.addLog(`${event.title} — TRAJETÓRIA ESTABILIZADA`, "green");
    document.getElementById("guardian-message").textContent = "RETORNANDO AO MONITORAMENTO...";
    this.setProtocol(6);
    setTimeout(() => this.setProtocol(0), 4000);
  }

  setCriticalState(count) {
    const anomalies = document.getElementById("anomalies");
    const mainAlert = document.getElementById("main-alert");
    const mode = document.getElementById("monitor-mode");

    anomalies.textContent = String(count).padStart(2, "0");

    if (count > 0) {
      mainAlert.classList.remove("hidden");
      mode.textContent = count >= 3 ? "ALERTA MÁXIMO" : "ANALISANDO";
      document.getElementById("radiation").textContent = count >= 2 ? "ALTA" : "ELEVADA";
      document.getElementById("solar-wind").textContent = count >= 3 ? "INTENSO" : "VARIÁVEL";
      document.getElementById("magnetic-field").textContent = count >= 3 ? "INSTÁVEL" : "OSCILANDO";
      document.getElementById("solar-storm").textContent = count >= 4 ? "ATIVA" : "EM OBSERVAÇÃO";
    } else {
      mainAlert.classList.add("hidden");
      mode.textContent = "ATIVO";
      document.getElementById("radiation").textContent = "BAIXA";
      document.getElementById("solar-wind").textContent = "CALMO";
      document.getElementById("magnetic-field").textContent = "ESTÁVEL";
      document.getElementById("solar-storm").textContent = "INATIVA";
      document.getElementById("guardian-message").textContent = "MONITORANDO ESPAÇO PROFUNDO...";
    }
  }

  setProtocol(index) {
    this.protocolCells.forEach((cell, i) => cell.classList.toggle("active", i === index));
    document.getElementById("protocol-code").textContent = String(index + 1).padStart(3, "0");
  }

  addLog(text, color = "normal") {
    const time = new Date().toLocaleTimeString("pt-BR", { hour12: false });
    this.log.unshift({ time, text, color });
    this.log = this.log.slice(0, this.settings.eventLogLimit);

    document.getElementById("event-log").innerHTML = this.log.map(item => `
      <div class="log-item ${item.color}">
        <time>${item.time}</time>
        <span>${item.text}</span>
      </div>
    `).join("");
  }

  startClock() {
    const update = () => {
      const now = new Date();
      document.getElementById("clock").textContent = now.toLocaleTimeString("pt-BR", { hour12: false });
      document.getElementById("date").textContent = now.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }).toUpperCase();
    };
    update();
    setInterval(update, 1000);
  }

  startTelemetry() {
    setInterval(() => {
      const energy = (96.7 + Math.random() * 2.4).toFixed(1);
      document.getElementById("energy").textContent = `${energy}%`;
      document.getElementById("energy-bar").style.width = `${energy}%`;
      document.getElementById("integrity").textContent = `${(97.5 + Math.random() * 1.8).toFixed(1)}%`;
      document.getElementById("satellites").textContent = 34 + Math.floor(Math.random() * 5);
      document.getElementById("asteroids").textContent = 2835 + Math.floor(Math.random() * 28);
      document.getElementById("comets").textContent = String(7 + Math.floor(Math.random() * 5)).padStart(2, "0");
      document.getElementById("debris").textContent = 148 + Math.floor(Math.random() * 12);
    }, 1800);
  }

  startWaveform() {
    const canvas = document.getElementById("wave-canvas");
    const ctx = canvas.getContext("2d");
    let phase = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.strokeStyle = "#32f29c";
      ctx.lineWidth = 1.2;
      ctx.beginPath();

      for (let x = 0; x < rect.width; x += 3) {
        const y = rect.height / 2
          + Math.sin(x * 0.10 + phase) * 5
          + Math.sin(x * 0.031 + phase * 1.6) * 4
          + (Math.random() - 0.5) * 3;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }

      ctx.stroke();
      phase += 0.11;
      requestAnimationFrame(draw);
    };

    draw();
  }

  startOrbitalMap() {
    const canvas = document.getElementById("orbital-map");
    const ctx = canvas.getContext("2d");
    let phase = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const cx = rect.width / 2;
      const cy = rect.height / 2;

      ctx.strokeStyle = "rgba(50,210,255,.24)";
      ctx.lineWidth = 1;

      for (let r = 18; r < Math.min(rect.width, rect.height) * 0.48; r += 15) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#ffb74a";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      for (let i = 0; i < 18; i++) {
        const r = 25 + (i % 7) * 15;
        const a = phase * (0.22 + (i % 4) * 0.07) + i * 0.79;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.42;
        ctx.fillStyle = i % 6 === 0 ? "#ff4d66" : "#6ce7ff";
        ctx.beginPath();
        ctx.arc(x, y, i % 6 === 0 ? 2.3 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      phase += 0.012;
      requestAnimationFrame(draw);
    };

    draw();
  }
}
