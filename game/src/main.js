// Duel Arena — the entry point: the loop, the phases, and the wiring
// between input, fighters, combat, sound and rendering.
//
// Phases: title → fight → (match over). R restarts from the win screen.
// `?shot=…` freezes one staged moment for screenshots instead of playing.
import { ARENA, CONTROLS, FIGHTERS } from './config.js';
import { Keyboard, readFighterInput } from './input.js';
import { Fighter } from './fighters.js';
import { Match } from './combat.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { shotFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = new Renderer(canvas);
const keyboard = new Keyboard();
const sounds = new SoundBank();

const ember = new Fighter(FIGHTERS.ember, CONTROLS.ember);
const storm = new Fighter(FIGHTERS.storm, CONTROLS.storm);
const match = new Match(ember, storm, sounds);

const game = {
  phase: 'title',
  time: 0,
  shot: null,
};

function announce(text) {
  if (status) status.textContent = text;
}

function startFight() {
  sounds.unlock();
  match.reset();
  game.phase = 'fight';
  announce('Fight! Ember versus Storm. First to zero health loses.');
}

function rematch() {
  startFight();
}

// A screenshot scene is staged once, drawn once, and never advanced: the
// image a headless browser captures is the same every run.
const shot = shotFromUrl(new URL(window.location.href));
if (shot) {
  game.shot = shot;
  const staged = stageShot(match, shot.shot, shot.seed);
  game.phase = staged.phase;
  renderer.draw(game, match);
  announce(`Duel Arena screenshot scene: ${shot.shot}.`);
} else {
  window.addEventListener('keydown', (event) => {
    sounds.unlock();
    if (game.phase === 'title' && (event.code === 'Enter' || event.code === 'Space')) {
      startFight();
    } else if (match.phase === 'over' && event.code === 'KeyR') {
      rematch();
    }
  });
  canvas.addEventListener('pointerdown', () => {
    sounds.unlock();
    if (game.phase === 'title') startFight();
    else if (match.phase === 'over') rematch();
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.time += dt;

    if (game.phase === 'fight' && match.phase === 'fight') {
      const emberInput = readFighterInput(keyboard, CONTROLS.ember);
      const stormInput = readFighterInput(keyboard, CONTROLS.storm);
      if (emberInput.jumpPressed) sounds.jump();
      if (stormInput.jumpPressed) sounds.jump();
      ember.update(emberInput, storm, dt);
      storm.update(stormInput, ember, dt);
      match.update(dt);
      if (match.phase === 'over') {
        announce(
          match.winner
            ? `${match.winner.def.name} wins the round. Press R to rematch.`
            : 'Draw. Press R to rematch.',
        );
      }
    }
    renderer.draw(game, match);
    keyboard.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
