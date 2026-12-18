import { createWorld } from './world.js';
import { createRenderer } from './render.js';
const canvas = document.getElementById('game');
const world = createWorld();
const renderer = createRenderer(canvas);
world.startMatch(11);
world.state.screen = 'title';
function frame() { renderer.draw(world.state); }
frame();
canvas.addEventListener('click', (ev) => {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * 1280 / r.width;
  const y = (ev.clientY - r.top) * 800 / r.height;
  const st = world.state;
  if (st.screen === 'title' || st.screen === 'win' || st.screen === 'loss') {
    if (x > 520 && x < 760 && ((st.screen === 'title' && y > 560 && y < 606) || (st.screen !== 'title' && y > 420 && y < 476))) { world.startMatch(st.screen === 'win' ? Math.min(11, st.keeper + 1) : st.keeper); st.screen = 'table'; }
    frame(); return;
  }
  if (y > 610 && y < 645 && x > 900) { st.buryMode = !st.buryMode; frame(); return; } // toggle answer/bury
  if (y >= 642 && y <= 780) {
    const i = Math.floor((x - 252) / 112);
    if (i >= 0 && i < st.playerHand.length && x - 252 - i * 112 <= 100) world.playCard(i, st.buryMode);
  }
  frame();
});
