// Duel Arena — the two fighters: position, physics and the move state
// machine. A fighter is idle, walking, jumping, punching, casting a
// fireball, blocking, reeling from a hit, or knocked out; combat.js decides
// when a move lands.
import { ARENA, MOVES } from './config.js';

const FRAME = 1 / 60;

export class Fighter {
  constructor(def, controls) {
    this.def = def;
    this.controls = controls;
    this.reset();
  }

  reset() {
    this.x = this.def.startX;
    this.y = ARENA.groundY - ARENA.fighterHeight;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.def.facing;
    this.health = 100;
    this.state = 'idle';
    this.stateFrames = 0;
    this.cooldownFrames = 0;
    this.onGround = true;
    this.blocking = false;
    this.walkCycle = 0;
    this.punchHasHit = false;
  }

  get width() {
    return ARENA.fighterWidth;
  }

  get height() {
    return ARENA.fighterHeight;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  get isAttacking() {
    return this.state === 'punch' || this.state === 'fireball';
  }

  // The punch only hurts during its active frames.
  get punchActive() {
    return (
      this.state === 'punch' &&
      this.stateFrames >= MOVES.punch.startupFrames &&
      this.stateFrames < MOVES.punch.startupFrames + MOVES.punch.activeFrames
    );
  }

  get alive() {
    return this.health > 0;
  }

  startPunch() {
    this.state = 'punch';
    this.stateFrames = 0;
    this.punchHasHit = false;
    this.vx = 0;
  }

  startFireball() {
    this.state = 'fireball';
    this.stateFrames = 0;
    this.cooldownFrames = MOVES.fireball.cooldownFrames;
    this.vx = 0;
  }

  takeHit(damage, knockback, fromX) {
    if (!this.alive) return;
    this.health = Math.max(0, this.health - damage);
    this.state = this.health <= 0 ? 'ko' : 'hit';
    this.stateFrames = 0;
    this.blocking = false;
    // Knocked away from whoever hit them, and a little off the ground.
    this.vx = (this.centerX >= fromX ? 1 : -1) * knockback;
    this.vy = -140;
    this.onGround = false;
  }

  takeBlockedHit(chipDamage) {
    this.health = Math.max(0, this.health - chipDamage);
    this.state = this.health <= 0 ? 'ko' : 'blockstun';
    this.stateFrames = 0;
  }

  update(input, opponent, dt) {
    this.stateFrames++;
    if (this.cooldownFrames > 0) this.cooldownFrames--;

    // Face the opponent while standing on the ground.
    if (this.onGround && this.state !== 'ko') {
      this.facing = opponent.centerX >= this.centerX ? 1 : -1;
    }

    // A finished move or stun returns to idle.
    const moveLength = (move) => move.startupFrames + move.activeFrames + move.recoverFrames;
    if (this.state === 'punch' && this.stateFrames >= moveLength(MOVES.punch)) {
      this.state = 'idle';
      this.stateFrames = 0;
    }
    if (this.state === 'fireball' && this.stateFrames >= MOVES.fireball.recoverFrames) {
      this.state = 'idle';
      this.stateFrames = 0;
    }
    if ((this.state === 'hit' || this.state === 'blockstun') && this.stateFrames >= 14) {
      this.state = 'idle';
      this.stateFrames = 0;
    }
    if (this.state === 'ko') {
      this.applyPhysics(dt);
      return;
    }

    const busyBefore = this.isAttacking || this.state === 'hit' || this.state === 'blockstun';
    this.blocking = false;

    if (!busyBefore) {
      if (input.jumpPressed && this.onGround) {
        this.vy = -ARENA.jumpSpeed;
        this.onGround = false;
        this.state = 'jump';
      } else if (input.punchPressed) {
        this.startPunch();
      } else if (input.fireballPressed && this.cooldownFrames <= 0) {
        this.startFireball();
      }
    }

    // Re-read after the input above: a punch or fireball started this frame
    // is busy, and a fighter mid-move cannot block.
    const busy = this.isAttacking || this.state === 'hit' || this.state === 'blockstun';
    this.blocking = !busy && this.onGround && input.block;

    // Walk, unless attacking, blocking or airborne.
    if (!busy && !this.blocking && this.onGround) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      this.vx = dir * ARENA.walkSpeed;
      this.state = dir !== 0 ? 'walk' : 'idle';
      if (dir !== 0) this.walkCycle += dt * 10;
    } else if (!this.onGround) {
      // Airborne: keep an attack or a hit reeling; anything else is a jump.
      if (this.state === 'idle' || this.state === 'walk' || this.state === 'block') {
        this.state = 'jump';
      }
    } else if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
    } else if (busy) {
      this.vx = 0;
    }

    this.applyPhysics(dt);
  }

  applyPhysics(dt) {
    if (!this.onGround) this.vy += ARENA.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // The arena walls hold both fighters.
    const minX = 40;
    const maxX = ARENA.width - 40 - this.width;
    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    // Land on the floor.
    const floorTop = ARENA.groundY - this.height;
    if (this.y >= floorTop) {
      this.y = floorTop;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'jump') {
        this.state = 'idle';
        this.stateFrames = 0;
      }
    }
    // Friction on the ground after a knockback.
    if (this.onGround && (this.state === 'hit' || this.state === 'ko')) {
      this.vx *= Math.pow(0.02, dt);
      if (Math.abs(this.vx) < 8) this.vx = 0;
    }
  }
}

// A fireball projectile: it flies straight, fades after crossing the arena,
// and dies on a hit or a block.
export class Fireball {
  constructor(owner, x, y, direction, color) {
    this.owner = owner;
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.color = color;
    this.radius = 16;
    this.speed = MOVES.fireball.speed;
    this.alive = true;
    this.age = 0;
  }

  update(dt) {
    this.x += this.direction * this.speed * dt;
    this.age += dt;
    if (this.x < -40 || this.x > ARENA.width + 40 || this.age > 4) this.alive = false;
  }

  hits(fighter) {
    if (fighter === this.owner || !fighter.alive) return false;
    const fx0 = fighter.x - 6;
    const fx1 = fighter.x + fighter.width + 6;
    const fy0 = fighter.y;
    const fy1 = fighter.y + fighter.height;
    return this.x + this.radius > fx0 && this.x - this.radius < fx1 && this.y > fy0 && this.y < fy1;
  }
}
