export class SpaceEngine {
  constructor({ settings }) {
    this.settings = settings;
    this.canvas = document.getElementById("space-canvas");
    this.effects = document.getElementById("effects-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.fx = this.effects.getContext("2d");
    this.width = innerWidth;
    this.height = innerHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.stars = [];
    this.comets = [];
    this.meteors = [];
    this.dust = [];
    this.highlights = new Map();
    this.lastCometSpawn = 0;
    this.lastMeteorSpawn = 0;
    this.nextCometDelay = this.random(settings.cometIntervalMin, settings.cometIntervalMax);
    this.frame = this.frame.bind(this);
  }

  init() {
    document.getElementById("space-bg").style.backgroundImage = `url("${this.settings.backgroundImage}")`;
    this.resize();
    addEventListener("resize", () => this.resize());
    requestAnimationFrame(this.frame);
  }

  resize() {
    this.width = innerWidth;
    this.height = innerHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);

    for (const canvas of [this.canvas, this.effects]) {
      canvas.width = this.width * this.dpr;
      canvas.height = this.height * this.dpr;
      canvas.style.width = `${this.width}px`;
      canvas.style.height = `${this.height}px`;
    }

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.fx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.stars = Array.from({ length: 360 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 1.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.04 + 0.01
    }));

    this.dust = Array.from({ length: 180 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.06,
      r: Math.random() * 2 + 0.2,
      alpha: Math.random() * 0.10 + 0.02
    }));
  }

  frame(time) {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.fx.clearRect(0, 0, this.width, this.height);

    this.drawStars(time);
    this.drawDust();
    this.spawnObjects(time);
    this.drawComets();
    this.drawMeteors();
    this.drawHighlights(time);

    requestAnimationFrame(this.frame);
  }

  drawStars(time) {
    for (const star of this.stars) {
      star.x += star.speed;
      if (star.x > this.width) star.x = 0;

      const twinkle = 0.5 + 0.5 * Math.sin(time * 0.001 + star.phase);
      this.ctx.fillStyle = `rgba(215,245,255,${0.15 + twinkle * 0.55})`;
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.r * twinkle, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawDust() {
    for (const p of this.dust) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height;
      if (p.y > this.height) p.y = 0;

      this.ctx.fillStyle = `rgba(80,210,255,${p.alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  spawnObjects(time) {
    if (time - this.lastCometSpawn > this.nextCometDelay && this.comets.length < this.settings.maxComets) {
      this.comets.push({
        x: -280,
        y: this.random(this.height * 0.08, this.height * 0.72),
        vx: this.random(7, 12),
        vy: this.random(0.2, 1.3),
        color: Math.random() > 0.5 ? "cyan" : "violet"
      });
      this.lastCometSpawn = time;
      this.nextCometDelay = this.random(this.settings.cometIntervalMin, this.settings.cometIntervalMax);
    }

    if (time - this.lastMeteorSpawn > this.random(1800, 3200) && this.meteors.length < this.settings.maxMeteors) {
      this.meteors.push({
        x: this.random(this.width * 0.25, this.width),
        y: -40,
        vx: this.random(-8, -4),
        vy: this.random(7, 12),
        life: 0,
        maxLife: this.random(80, 150)
      });
      this.lastMeteorSpawn = time;
    }
  }

  drawComets() {
    for (const comet of this.comets) {
      comet.x += comet.vx;
      comet.y += comet.vy;

      const length = 260;
      const gradient = this.fx.createLinearGradient(comet.x - length, comet.y - 28, comet.x, comet.y);
      gradient.addColorStop(0, "rgba(70,200,255,0)");
      gradient.addColorStop(0.65, comet.color === "cyan" ? "rgba(90,225,255,.30)" : "rgba(180,90,255,.28)");
      gradient.addColorStop(1, "rgba(255,255,255,.98)");

      this.fx.strokeStyle = gradient;
      this.fx.lineWidth = 3;
      this.fx.beginPath();
      this.fx.moveTo(comet.x - length, comet.y - 28);
      this.fx.lineTo(comet.x, comet.y);
      this.fx.stroke();

      this.fx.shadowColor = comet.color === "cyan" ? "#7fefff" : "#d17cff";
      this.fx.shadowBlur = 18;
      this.fx.fillStyle = "#fff";
      this.fx.beginPath();
      this.fx.arc(comet.x, comet.y, 3.2, 0, Math.PI * 2);
      this.fx.fill();
      this.fx.shadowBlur = 0;
    }

    this.comets = this.comets.filter(c => c.x < this.width + 320 && c.y < this.height + 180);
  }

  drawMeteors() {
    for (const meteor of this.meteors) {
      meteor.x += meteor.vx;
      meteor.y += meteor.vy;
      meteor.life += 1;

      const gradient = this.fx.createLinearGradient(
        meteor.x - meteor.vx * 12,
        meteor.y - meteor.vy * 12,
        meteor.x,
        meteor.y
      );
      gradient.addColorStop(0, "rgba(255,150,70,0)");
      gradient.addColorStop(1, "rgba(255,238,175,.95)");

      this.fx.strokeStyle = gradient;
      this.fx.lineWidth = 2;
      this.fx.beginPath();
      this.fx.moveTo(meteor.x - meteor.vx * 12, meteor.y - meteor.vy * 12);
      this.fx.lineTo(meteor.x, meteor.y);
      this.fx.stroke();
    }

    this.meteors = this.meteors.filter(m => (
      m.life < m.maxLife &&
      m.y < this.height + 100 &&
      m.x > -100
    ));
  }

  highlightAnomaly(event) {
    this.highlights.set(event.id, { ...event, start: performance.now() });
  }

  removeHighlight(id) {
    this.highlights.delete(id);
  }

  drawHighlights(time) {
    for (const event of this.highlights.values()) {
      const x = this.width * event.x / 100;
      const y = this.height * event.y / 100;
      const pulse = 1 + Math.sin(time * 0.008) * 0.18;
      const color = event.color === "red" ? "255,60,80" : event.color === "amber" ? "255,190,60" : "50,220,255";

      this.fx.strokeStyle = `rgba(${color},.88)`;
      this.fx.lineWidth = 1.5;

      for (let i = 1; i <= 3; i++) {
        this.fx.beginPath();
        this.fx.arc(x, y, (14 + i * 11) * pulse, 0, Math.PI * 2);
        this.fx.stroke();
      }

      this.fx.beginPath();
      this.fx.moveTo(x - 58, y);
      this.fx.lineTo(x + 58, y);
      this.fx.moveTo(x, y - 58);
      this.fx.lineTo(x, y + 58);
      this.fx.stroke();

      this.fx.fillStyle = `rgba(${color},.96)`;
      this.fx.beginPath();
      this.fx.arc(x, y, 4.5, 0, Math.PI * 2);
      this.fx.fill();
    }
  }

  random(min, max) {
    return Math.random() * (max - min) + min;
  }
}
