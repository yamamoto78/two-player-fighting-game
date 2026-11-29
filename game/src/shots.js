// Duel Arena — deterministic screenshot scenes.
//
// `?shot=start|play|clash|end&seed=N` stages one frozen moment so the
// screenshots are reproducible: the title screen, a mid-fight fireball, a
// clash of punches, or the win screen. A seed only varies the exact
// positions, never which moment is shown.
import { ARENA, MOVES, seededRandom } from './config.js';

export function shotFromUrl(url) {
  const params = new URLSearchParams(url.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') ?? '1') || 1;
  return { shot, seed };
}

// Stage a scene on a fresh match and return the frozen frame to draw.
export function stageShot(match, shot, seed) {
  const rand = seededRandom(seed * 7919 + shot.length * 131);
  const ember = match.ember;
  const storm = match.storm;

  if (shot === 'start') {
    return { phase: 'title' };
  }

  if (shot === 'play') {
    // Mid-fight: Ember has just cast, a fireball is mid-flight, Storm is
    // stepping in, both health bars dented and the clock running.
    ember.x = 470 + Math.floor(rand() * 40);
    ember.y = ARENA.groundY - ARENA.fighterHeight;
    ember.facing = 1;
    ember.health = 82;
    ember.state = 'idle';
    storm.x = 830 + Math.floor(rand() * 40);
    storm.y = ARENA.groundY - ARENA.fighterHeight;
    storm.facing = -1;
    storm.health = 74;
    storm.state = 'walk';
    storm.walkCycle = 1.2;
    match.timeLeft = 47;
    match.fireballs = [
      {
        owner: ember,
        x: 640,
        y: ARENA.groundY - ARENA.fighterHeight + 64,
        direction: 1,
        color: ember.def.accent,
        radius: 16,
        speed: MOVES.fireball.speed,
        alive: true,
        age: 0.4,
        update() {},
        hits() {
          return false;
        },
      },
    ];
    match.addSpark(700, ARENA.groundY - 120, '#ffd43b', 10);
    for (const s of match.sparks) s.age = 0.12;
    return { phase: 'fight' };
  }

  if (shot === 'clash') {
    // Both fighters mid-punch, fists about to meet in the middle.
    ember.x = 520;
    ember.y = ARENA.groundY - ARENA.fighterHeight;
    ember.facing = 1;
    ember.health = 88;
    ember.state = 'punch';
    ember.stateFrames = MOVES.punch.startupFrames + 1;
    storm.x = 640;
    storm.y = ARENA.groundY - ARENA.fighterHeight;
    storm.facing = -1;
    storm.health = 91;
    storm.state = 'punch';
    storm.stateFrames = MOVES.punch.startupFrames + 2;
    match.timeLeft = 38;
    match.addSpark(640, ARENA.groundY - 90, '#ffffff', 26);
    match.addSpark(640, ARENA.groundY - 90, '#ffd43b', 18);
    for (const s of match.sparks) s.age = 0.08;
    return { phase: 'fight' };
  }

  if (shot === 'end') {
    // The round is over: Storm is knocked out on the floor, Ember stands
    // victorious, and the win screen names the winner.
    ember.x = 520;
    ember.y = ARENA.groundY - ARENA.fighterHeight;
    ember.facing = 1;
    ember.health = 63;
    ember.state = 'idle';
    storm.x = 760;
    storm.y = ARENA.groundY - ARENA.fighterHeight;
    storm.facing = 1;
    storm.health = 0;
    storm.state = 'ko';
    match.timeLeft = 21;
    match.phase = 'over';
    match.winner = ember;
    return { phase: 'fight' };
  }

  return { phase: 'fight' };
}
