// Duel Arena — everything the player sees: the dusk arena, the two
// fighters drawn as distinct canvas silhouettes, health bars and timer,
// hit sparks and fireballs, and the title and win screens.
import { ARENA, STAGE } from './config.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = ARENA.width;
    this.canvas.height = ARENA.height;
  }

  drawStage(t) {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, ARENA.groundY);
    sky.addColorStop(0, STAGE.skyTop);
    sky.addColorStop(1, STAGE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, ARENA.width, ARENA.groundY + 2);
    // Low sun and drifting clouds behind the fighters.
    const sun = ctx.createRadialGradient(640, 430, 10, 640, 430, 260);
    sun.addColorStop(0, 'rgba(255, 170, 80, 0.85)');
    sun.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(340, 130, 600, 600);
    ctx.fillStyle = '#ffcf8a';
    ctx.beginPath();
    ctx.arc(640, 470, 58, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    for (let i = 0; i < 4; i++) {
      const cx = ((t * 12 + i * 340) % (ARENA.width + 320)) - 160;
      const cy = 110 + i * 62;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 150, 26, 0, 0, TAU);
      ctx.fill();
    }
    // Distant rooftops and torches.
    ctx.fillStyle = '#241a30';
    for (let i = 0; i < 9; i++) {
      const w = 120 + ((i * 67) % 90);
      const x = i * 150 - 20;
      const h = 90 + ((i * 53) % 80);
      ctx.fillRect(x, ARENA.groundY - h, w, h);
      ctx.beginPath();
      ctx.moveTo(x, ARENA.groundY - h);
      ctx.lineTo(x + w / 2, ARENA.groundY - h - 34);
      ctx.lineTo(x + w, ARENA.groundY - h);
      ctx.closePath();
      ctx.fill();
    }
    // Stone floor with perspective lines.
    const floor = ctx.createLinearGradient(0, ARENA.groundY, 0, ARENA.height);
    floor.addColorStop(0, STAGE.floorTop);
    floor.addColorStop(1, STAGE.floorBottom);
    ctx.fillStyle = floor;
    ctx.fillRect(0, ARENA.groundY, ARENA.width, ARENA.height - ARENA.groundY);
    ctx.strokeStyle = STAGE.floorLine;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, ARENA.groundY);
    ctx.lineTo(ARENA.width, ARENA.groundY);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    for (let i = 1; i < 6; i++) {
      const y = ARENA.groundY + i * 16;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA.width, y);
      ctx.stroke();
    }
    // Two braziers burning at the arena edges.
    this.drawBrazier(70, ARENA.groundY, t, 0);
    this.drawBrazier(ARENA.width - 70, ARENA.groundY, t, 1.7);
  }

  drawBrazier(x, y, t, phase) {
    const { ctx } = this;
    const flame = Math.sin(t * 9 + phase) * 4;
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(x - 16, y - 46, 32, 46);
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 44);
    ctx.quadraticCurveTo(x - 20, y - 66 - flame, x, y - 78 - flame);
    ctx.quadraticCurveTo(x + 20, y - 66 - flame, x + 13, y - 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 44);
    ctx.quadraticCurveTo(x - 10, y - 58 - flame, x, y - 66 - flame);
    ctx.quadraticCurveTo(x + 10, y - 58 - flame, x + 7, y - 44);
    ctx.closePath();
    ctx.fill();
  }

  drawHealthBar(x, y, w, fighter, alignRight) {
    const { ctx } = this;
    const ratio = Math.max(0, fighter.health / 100);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    roundRect(ctx, x - 3, y - 3, w + 6, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#2b1d16';
    roundRect(ctx, x, y, w, 28, 6);
    ctx.fill();
    const fillW = w * ratio;
    const fillX = alignRight ? x + w - fillW : x;
    const grad = ctx.createLinearGradient(fillX, y, fillX + fillW, y);
    grad.addColorStop(0, ratio > 0.3 ? '#69db7c' : '#ffa94d');
    grad.addColorStop(1, ratio > 0.3 ? '#2f9e44' : '#e8590c');
    ctx.fillStyle = grad;
    if (fillW > 0) {
      roundRect(ctx, fillX, y, fillW, 28, 6);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const lx = x + (w / 4) * i;
      ctx.beginPath();
      ctx.moveTo(lx, y + 3);
      ctx.lineTo(lx, y + 25);
      ctx.stroke();
    }
    text(ctx, fighter.def.name, alignRight ? x + w : x, y + 44, 22, fighter.def.trim, alignRight ? 'right' : 'left');
    text(ctx, fighter.def.title, alignRight ? x + w : x, y + 66, 13, 'rgba(255,255,255,0.65)', alignRight ? 'right' : 'left', 600);
  }

  drawHud(match, t, phase) {
    const { ctx } = this;
    this.drawHealthBar(36, 26, 470, match.ember, false);
    this.drawHealthBar(ARENA.width - 36 - 470, 26, 470, match.storm, true);
    // Round timer in a medallion between the bars.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(640, 44, 34, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 44, 34, 0, TAU);
    ctx.stroke();
    const seconds = Math.ceil(match.timeLeft);
    text(ctx, String(seconds), 640, 46, 30, '#ffffff');
    text(ctx, 'ROUND 1 — FIRST TO ZERO WINS', 640, 108, 15, 'rgba(255,255,255,0.75)', 'center', 700);
    if (phase === 'fight' && match.phase === 'fight' && match.timeLeft > ARENA.roundSeconds - 1.2) {
      text(ctx, 'FIGHT!', 640, 300, 72, '#ffd43b');
    }
    void t;
  }

  // Each fighter is a distinct silhouette: the Ember Knight is broad, with
  // a horned helm and a heavy blade; the Storm Rogue is lean, hooded, with
  // a curved dagger and a trailing scarf.
  drawFighter(f, t) {
    const { ctx } = this;
    const def = f.def;
    const x = f.x;
    const y = f.y;
    const dir = f.facing;
    const bob = f.state === 'walk' ? Math.sin(f.walkCycle) * 3 : Math.sin(t * 2 + f.x) * 1.5;
    // A knocked-out fighter lies flat on the arena floor; a hit fighter
    // reels backwards; a punch leans into the blow.
    const lean = f.state === 'ko' ? -dir * 1.45 : f.state === 'hit' ? -dir * 0.16 : f.state === 'punch' ? dir * 0.1 : 0;
    const flash = f.state === 'hit' ? 0.55 : 0;

    // Shadow first, unrotated, so a fallen fighter still casts one.
    ctx.save();
    ctx.translate(x + f.width / 2, y + f.height);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, -2, f.state === 'ko' ? 62 : 42, 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(x + f.width / 2, y + f.height);
    ctx.rotate(lean);
    ctx.translate(-f.width / 2, -f.height);

    const bodyY = bob;
    if (def.id === 'ember') {
      this.drawEmberKnight(f, bodyY, flash);
    } else {
      this.drawStormRogue(f, bodyY, flash);
    }

    // Blocking reads at a glance: a bright shield arc in front.
    if (f.blocking || f.state === 'blockstun') {
      ctx.strokeStyle = 'rgba(165, 216, 255, 0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const cx = dir > 0 ? f.width + 8 : -8;
      ctx.arc(cx, 78 + bodyY, 52, dir > 0 ? -Math.PI / 2.4 : Math.PI - Math.PI / 2.4, dir > 0 ? Math.PI / 2.4 : Math.PI + Math.PI / 2.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(165, 216, 255, 0.15)';
      ctx.fill();
    }
    ctx.restore();
  }

  drawEmberKnight(f, bodyY, flash) {
    const { ctx } = this;
    const def = f.def;
    const main = flash > 0 ? '#ffffff' : def.body;
    const dark = flash > 0 ? '#ffe8cc' : def.dark;
    const punchExt = f.punchActive || f.state === 'punch' ? 34 : 0;
    const dir = f.facing;
    // Legs: armored greaves, wide stance.
    ctx.fillStyle = dark;
    ctx.fillRect(16, 112 + bodyY, 16, 36);
    ctx.fillRect(42, 112 + bodyY, 16, 36);
    ctx.fillStyle = def.trim;
    ctx.fillRect(16, 142 + bodyY, 16, 5);
    ctx.fillRect(42, 142 + bodyY, 16, 5);
    // Torso: broad plate with a flame emblem.
    ctx.fillStyle = main;
    roundRect(ctx, 10, 58 + bodyY, 54, 56, 10);
    ctx.fill();
    ctx.fillStyle = def.trim;
    ctx.beginPath();
    ctx.moveTo(37, 70 + bodyY);
    ctx.quadraticCurveTo(27, 82 + bodyY, 37, 96 + bodyY);
    ctx.quadraticCurveTo(47, 82 + bodyY, 37, 70 + bodyY);
    ctx.closePath();
    ctx.fill();
    // Belt.
    ctx.fillStyle = dark;
    ctx.fillRect(10, 104 + bodyY, 54, 10);
    // Back arm.
    ctx.fillStyle = dark;
    ctx.fillRect(dir > 0 ? 2 : 56, 64 + bodyY, 12, 34);
    // Punching arm + heavy blade, reaching forward.
    const armX = dir > 0 ? 52 : 10;
    ctx.fillStyle = main;
    ctx.fillRect(dir > 0 ? armX : armX - punchExt, 66 + bodyY, 14 + punchExt, 13);
    ctx.fillStyle = def.trim;
    ctx.fillRect(dir > 0 ? armX + 8 + punchExt : armX - punchExt - 6, 60 + bodyY, 8, 26);
    // Helm with horns.
    ctx.fillStyle = main;
    roundRect(ctx, 16, 18 + bodyY, 42, 42, 12);
    ctx.fill();
    ctx.fillStyle = def.trim;
    ctx.beginPath();
    ctx.moveTo(16, 26 + bodyY);
    ctx.lineTo(2, 10 + bodyY);
    ctx.lineTo(24, 18 + bodyY);
    ctx.closePath();
    ctx.moveTo(58, 26 + bodyY);
    ctx.lineTo(72, 10 + bodyY);
    ctx.lineTo(50, 18 + bodyY);
    ctx.closePath();
    ctx.fill();
    // Visor slit.
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(dir > 0 ? 38 : 22, 34 + bodyY, 18, 6);
    // Cape.
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? 12 : 62, 58 + bodyY);
    ctx.lineTo(dir > 0 ? 2 : 72, 118 + bodyY);
    ctx.lineTo(dir > 0 ? 14 : 60, 118 + bodyY);
    ctx.closePath();
    ctx.fill();
    void f;
  }

  drawStormRogue(f, bodyY, flash) {
    const { ctx } = this;
    const def = f.def;
    const main = flash > 0 ? '#ffffff' : def.body;
    const dark = flash > 0 ? '#dbeafe' : def.dark;
    const punchExt = f.punchActive || f.state === 'punch' ? 30 : 0;
    const dir = f.facing;
    // Legs: slim, mid-stride.
    ctx.fillStyle = dark;
    const stride = f.state === 'walk' ? Math.sin(f.walkCycle) * 8 : 4;
    ctx.fillRect(24 - stride, 116 + bodyY, 12, 32);
    ctx.fillRect(40 + stride, 116 + bodyY, 12, 32);
    // Torso: lean tunic with a lightning sash.
    ctx.fillStyle = main;
    roundRect(ctx, 18, 62 + bodyY, 38, 54, 12);
    ctx.fill();
    ctx.strokeStyle = def.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 104 + bodyY);
    ctx.lineTo(32, 92 + bodyY);
    ctx.lineTo(28, 84 + bodyY);
    ctx.lineTo(40, 70 + bodyY);
    ctx.stroke();
    // Scarf trailing behind.
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? 20 : 54, 66 + bodyY);
    ctx.quadraticCurveTo(dir > 0 ? -6 : 80, 74 + bodyY + Math.sin(f.walkCycle) * 3, dir > 0 ? 2 : 72, 92 + bodyY);
    ctx.lineTo(dir > 0 ? 10 : 64, 84 + bodyY);
    ctx.closePath();
    ctx.fill();
    // Back arm.
    ctx.fillStyle = dark;
    ctx.fillRect(dir > 0 ? 10 : 52, 68 + bodyY, 10, 30);
    // Punching arm + curved dagger.
    const armX = dir > 0 ? 48 : 16;
    ctx.fillStyle = main;
    ctx.fillRect(dir > 0 ? armX : armX - punchExt, 70 + bodyY, 12 + punchExt, 11);
    ctx.strokeStyle = '#e7f5ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const tipX = dir > 0 ? armX + 14 + punchExt + 16 : armX - punchExt - 16;
    ctx.moveTo(dir > 0 ? armX + 12 + punchExt : armX - punchExt, 76 + bodyY);
    ctx.quadraticCurveTo(tipX, 66 + bodyY, tipX, 82 + bodyY);
    ctx.stroke();
    // Hood.
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.arc(37, 38 + bodyY, 24, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(37, 14 + bodyY);
    ctx.lineTo(37 - dir * 6, 4 + bodyY);
    ctx.lineTo(37 + dir * 16, 20 + bodyY);
    ctx.closePath();
    ctx.fill();
    // Face shadow with glowing eyes.
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(37 + dir * 6, 40 + bodyY, 14, 0, TAU);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(37 + dir * 10, 38 + bodyY, 2.6, 0, TAU);
    ctx.arc(37 + dir * 2, 38 + bodyY, 2.6, 0, TAU);
    ctx.fill();
    void f;
  }

  drawFireballs(match) {
    const { ctx } = this;
    for (const ball of match.fireballs) {
      const glow = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, 58);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      glow.addColorStop(0.35, ball.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 58, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = ball.color;
      ctx.beginPath();
      ctx.arc(ball.x - ball.direction * 18, ball.y, 15, 0, TAU);
      ctx.fill();
    }
  }

  drawSparks(match) {
    const { ctx } = this;
    for (const s of match.sparks) {
      const left = 1 - s.age / s.life;
      ctx.globalAlpha = left;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      ctx.globalAlpha = 1;
    }
  }

  drawTitle(t) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(10, 8, 20, 0.62)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    text(ctx, 'DUEL ARENA', 640, 168, 92, '#ffd43b');
    text(ctx, 'TWO FIGHTERS · ONE KEYBOARD · ONE ROUND', 640, 238, 22, '#ffffff');
    // The two fighters, posed either side of the versus mark.
    text(ctx, 'EMBER', 430, 330, 44, '#ff922b');
    text(ctx, 'the Ember Knight', 430, 372, 18, 'rgba(255,255,255,0.75)', 'center', 600);
    text(ctx, 'VS', 640, 348, 64, '#ffffff');
    text(ctx, 'STORM', 850, 330, 44, '#63e6be');
    text(ctx, 'the Storm Rogue', 850, 372, 18, 'rgba(255,255,255,0.75)', 'center', 600);
    text(ctx, 'P1 — A / D move · W jump · S block · F punch · G fireball', 640, 452, 20, '#ffd43b', 'center', 700);
    text(ctx, 'P2 — ← / → move · ↑ jump · ↓ block · K punch · L fireball', 640, 486, 20, '#a5d8ff', 'center', 700);
    text(ctx, 'Block to shrug off punches and fireballs. First to zero health loses.', 640, 528, 17, 'rgba(255,255,255,0.8)', 'center', 600);
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.globalAlpha = pulse;
    text(ctx, 'PRESS ENTER OR CLICK TO FIGHT', 640, 600, 26, '#ffffff');
    ctx.globalAlpha = 1;
  }

  drawWin(match) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    if (match.winner) {
      text(ctx, `${match.winner.def.name} WINS!`, 640, 250, 84, match.winner.def.trim);
      text(ctx, `${match.winner.def.title} takes the round`, 640, 330, 24, '#ffffff', 'center', 600);
      text(ctx, `EMBER ${match.ember.health} — ${match.storm.health} STORM`, 640, 392, 22, 'rgba(255,255,255,0.85)', 'center', 700);
    } else {
      text(ctx, 'DRAW!', 640, 250, 84, '#ffd43b');
      text(ctx, 'Neither fighter fell — the round ends even', 640, 330, 24, '#ffffff', 'center', 600);
    }
    text(ctx, 'PRESS R TO REMATCH', 640, 470, 28, '#ffffff');
    text(ctx, 'P1: A/D move · W jump · S block · F punch · G fireball', 640, 530, 17, '#ffd43b', 'center', 700);
    text(ctx, 'P2: arrows move/jump/block · K punch · L fireball', 640, 558, 17, '#a5d8ff', 'center', 700);
  }

  draw(game, match) {
    const { ctx } = this;
    ctx.save();
    if (match.shake > 0) {
      ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
    }
    this.drawStage(game.time);
    this.drawFireballs(match);
    this.drawFighter(match.ember, game.time);
    this.drawFighter(match.storm, game.time);
    this.drawSparks(match);
    this.drawHud(match, game.time, game.phase);
    if (game.phase === 'title') this.drawTitle(game.time);
    if (match.phase === 'over') this.drawWin(match);
    ctx.restore();
  }
}
