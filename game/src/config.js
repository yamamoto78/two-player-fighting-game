// Duel Arena — the numbers every other module shares: arena size, physics,
// fighter stats, move data and the two fighters' looks and controls.
export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 620,
  roundSeconds: 60,
  gravity: 2600,
  walkSpeed: 300,
  jumpSpeed: 950,
  fighterWidth: 74,
  fighterHeight: 148,
};

export const MOVES = {
  punch: {
    damage: 7,
    reach: 96,
    startupFrames: 5,
    activeFrames: 4,
    recoverFrames: 12,
    knockback: 260,
    hitStopMs: 90,
  },
  fireball: {
    damage: 9,
    speed: 460,
    cooldownFrames: 48,
    recoverFrames: 18,
    knockback: 200,
    hitStopMs: 70,
  },
  blockChipDamage: 1,
};

// A tiny deterministic generator so a screenshot seed always stages the
// same scene: mulberry32.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FIGHTERS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'the Ember Knight',
    body: '#e8590c',
    dark: '#a83208',
    trim: '#ffd43b',
    accent: '#ff922b',
    startX: 380,
    facing: 1,
  },
  storm: {
    id: 'storm',
    name: 'STORM',
    title: 'the Storm Rogue',
    body: '#3b82f6',
    dark: '#1e3a8a',
    trim: '#a5d8ff',
    accent: '#63e6be',
    startX: 900,
    facing: -1,
  },
};

// One keyboard, two players. P1 on the left hand, P2 on the arrows.
export const CONTROLS = {
  ember: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    punch: 'KeyF',
    fireball: 'KeyG',
  },
  storm: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    punch: 'KeyK',
    fireball: 'KeyL',
  },
};

export const STAGE = {
  skyTop: '#1b2340',
  skyBottom: '#4a2c4d',
  farGlow: '#ff922b',
  floorTop: '#5c4a33',
  floorBottom: '#2e2118',
  floorLine: '#8a6d4b',
};
