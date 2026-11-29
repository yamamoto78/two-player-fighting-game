// Duel Arena — combat resolution: punches, fireballs, blocks, hit-stop,
// sparks and the end of the round. The match owns both fighters and the
// projectiles between them; render.js only draws what it reports.
import { ARENA, MOVES } from './config.js';
import { Fireball } from './fighters.js';

export class Match {
  constructor(ember, storm, sounds) {
    this.ember = ember;
    this.storm = storm;
    this.sounds = sounds;
    this.fireballs = [];
    this.sparks = [];
    this.phase = 'fight';
    this.winner = null;
    this.timeLeft = ARENA.roundSeconds;
    this.hitStopMs = 0;
    this.shake = 0;
    this.roundEndAt = 0;
  }

  reset() {
    this.ember.reset();
    this.storm.reset();
    this.fireballs = [];
    this.sparks = [];
    this.phase = 'fight';
    this.winner = null;
    this.timeLeft = ARENA.roundSeconds;
    this.hitStopMs = 0;
    this.shake = 0;
  }

  // A punch lands when the attacker's fist reaches the defender's body
  // while the punch is in its active frames.
  punchInRange(attacker, defender) {
    if (!attacker.punchActive || attacker.punchHasHit || !defender.alive) return false;
    const fistX = attacker.facing > 0 ? attacker.x + attacker.width : attacker.x;
    const reach = MOVES.punch.reach;
    const front = attacker.facing > 0 ? fistX + reach : fistX - reach;
    const d0 = Math.min(defender.x, defender.x + defender.width);
    const d1 = Math.max(defender.x, defender.x + defender.width);
    const hitX = attacker.facing > 0 ? front >= d0 && fistX <= d1 : front <= d1 && fistX >= d0;
    const vertical = attacker.y < defender.y + defender.height && attacker.y + attacker.height > defender.y;
    return hitX && vertical;
  }

  defenderIsBlocking(defender, attacker) {
    if (!defender.blocking) return false;
    // A block only works when the defender faces the attack.
    return (attacker.centerX >= defender.centerX) === (defender.facing > 0);
  }

  addSpark(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 320;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.34 + Math.random() * 0.22,
        age: 0,
        color,
        size: 5 + Math.random() * 7,
      });
    }
  }

  resolvePunch(attacker, defender) {
    attacker.punchHasHit = true;
    const midX = (attacker.centerX + defender.centerX) / 2;
    const midY = attacker.y + 62;
    if (this.defenderIsBlocking(defender, attacker)) {
      defender.takeBlockedHit(MOVES.blockChipDamage);
      this.sounds.blockHit();
      this.addSpark(midX, midY, '#a5d8ff', 8);
      this.hitStopMs = 50;
    } else {
      defender.takeHit(MOVES.punch.damage, MOVES.punch.knockback, attacker.centerX);
      this.sounds.punchHit();
      this.addSpark(midX, midY, '#ffd43b', 14);
      this.hitStopMs = MOVES.punch.hitStopMs;
      this.shake = 7;
    }
  }

  resolveFireballHit(ball, defender) {
    ball.alive = false;
    const hitY = ball.y;
    if (this.defenderIsBlocking(defender, ball.owner)) {
      defender.takeBlockedHit(MOVES.blockChipDamage);
      this.sounds.blockHit();
      this.addSpark(ball.x, hitY, '#a5d8ff', 8);
      this.hitStopMs = 50;
    } else {
      defender.takeHit(MOVES.fireball.damage, MOVES.fireball.knockback, ball.x);
      this.sounds.fireballHit();
      this.addSpark(ball.x, hitY, ball.color, 16);
      this.hitStopMs = MOVES.fireball.hitStopMs;
      this.shake = 8;
    }
  }

  update(dt) {
    if (this.phase !== 'fight') return;

    // Hit-stop freezes the fighters for a few frames after a clean hit.
    if (this.hitStopMs > 0) {
      this.hitStopMs -= dt * 1000;
      return;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 40);

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) this.endRound(this.ember.health === this.storm.health ? null : this.ember.health > this.storm.health ? this.ember : this.storm);

    // A fireball is born the moment the cast finishes its wind-up.
    for (const fighter of [this.ember, this.storm]) {
      if (fighter.state === 'fireball' && fighter.stateFrames === 6 && !fighter.fireballSpawned) {
        fighter.fireballSpawned = true;
        const x = fighter.facing > 0 ? fighter.x + fighter.width + 10 : fighter.x - 10;
        this.fireballs.push(new Fireball(fighter, x, fighter.y + 64, fighter.facing, fighter.def.accent));
        this.sounds.fireballCast();
      }
      if (fighter.state !== 'fireball') fighter.fireballSpawned = false;
    }

    if (this.punchInRange(this.ember, this.storm)) this.resolvePunch(this.ember, this.storm);
    if (this.punchInRange(this.storm, this.ember)) this.resolvePunch(this.storm, this.ember);

    for (const ball of this.fireballs) {
      ball.update(dt);
      const target = ball.owner === this.ember ? this.storm : this.ember;
      if (ball.alive && ball.hits(target)) this.resolveFireballHit(ball, target);
    }
    this.fireballs = this.fireballs.filter((b) => b.alive);

    // The two fighters cannot walk through each other.
    const a = this.ember;
    const b = this.storm;
    if (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y) {
      const overlap = a.x + a.width - b.x;
      if (overlap > 0 && overlap < a.width) {
        const push = overlap / 2;
        a.x -= push;
        b.x += push;
      }
    }

    for (const spark of this.sparks) {
      spark.age += dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 900 * dt;
    }
    this.sparks = this.sparks.filter((s) => s.age < s.life);

    if (!this.ember.alive) this.endRound(this.storm);
    else if (!this.storm.alive) this.endRound(this.ember);
  }

  endRound(winner) {
    this.phase = 'over';
    this.winner = winner;
    this.sounds.roundEnd();
  }
}
