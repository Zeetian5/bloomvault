// BLOOMVAULT v2b renderer — winner-pattern table: dark rich felt, gold trim,
// telegraphed intent, counter wheel, combos, hint math, named ability cards.
// Cover is a live mid-game table with a giant x2 BLOOM event banner, no overlay.
import { SUITS, KEEPERS, HIVES, CHARMS, ABILITIES, counterSuit } from './world.js';
const W = 1280, H = 800;
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function suitGlyph(ctx, suit, cx, cy, s, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color;
  if (suit === 0) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; const px = cx + s * Math.cos(a), py = cy + s * Math.sin(a); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(cx, cy, s * 0.36, 0, 7); ctx.fill();
  } else if (suit === 1) {
    for (const [dx, dy, r] of [[-0.45, 0.25, 0.52], [0.45, 0.25, 0.52], [0, -0.35, 0.58], [0, 0.55, 0.5]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(cx + s * 0.3, cy - s * 0.95, s * 0.5, s * 0.22, -0.6, 0, 7); ctx.fill();
    if (color === '#ffffff') { ctx.fillStyle = '#db2777'; for (const [dx, dy] of [[-0.45, 0.25], [0.45, 0.25], [0, -0.35], [0, 0.55]]) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, s * 0.2, 0, 7); ctx.fill(); } }
  } else if (suit === 2) {
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.55, s * 1.0, 0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#022c22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.45, cy + s * 0.75); ctx.lineTo(cx + s * 0.45, cy - s * 0.75); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.15, s * 0.85, 0, 7); ctx.fill();
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.6); ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 1.1, cx + s * 0.55, cy - s * 1.15); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(cx - s * 0.3, cy - s * 0.15, s * 0.22, 0, 7); ctx.fill();
  }
}
function flower(ctx, cx, cy, s, petal, core) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    ctx.beginPath(); ctx.ellipse(cx + s * 0.62 * Math.cos(a), cy + s * 0.62 * Math.sin(a), s * 0.5, s * 0.3, a, 0, 7); ctx.fill();
  }
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, s * 0.42, 0, 7); ctx.fill();
}
function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save();
  if (opts.glow) { ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 24; }
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, s.pale); g.addColorStop(1, '#ffffff');
  rr(ctx, x, y, w, h, 13); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = opts.glow ? 5 : 3.5; ctx.strokeStyle = s.color; ctx.stroke();
  rr(ctx, x, y, w, 32, 13); ctx.fillStyle = s.color; ctx.fill();
  ctx.fillRect(x, y + 19, w, 13);
  txt(ctx, card.rank, x + 11, y + 17, 23, '#ffffff');
  suitGlyph(ctx, card.suit, x + w - 19, y + 16, 9.5, '#ffffff');
  // art window
  rr(ctx, x + 8, y + 38, w - 16, h - 86, 9);
  const ag = ctx.createLinearGradient(x, y + 38, x, y + h - 48);
  ag.addColorStop(0, s.color); ag.addColorStop(1, s.dark);
  ctx.fillStyle = ag; ctx.fill();
  flower(ctx, x + w * 0.24, y + 52, 9, 'rgba(255,255,255,.85)', '#fde68a');
  flower(ctx, x + w * 0.78, y + h - 62, 8, 'rgba(255,255,255,.7)', '#fde68a');
  suitGlyph(ctx, card.suit, x + w / 2, y + 38 + (h - 86) / 2, w * 0.27, '#ffffff');
  txt(ctx, card.name.toUpperCase(), x + w / 2, y + h - 36, w < 95 ? 9.5 : 11, s.dark, 'center');
  txt(ctx, ABILITIES[card.suit], x + 8, y + h - 20, 10.5, '#57534e', 'left', 700);
  // power badge
  ctx.beginPath(); ctx.arc(x + w - 15, y + h - 15, 14, 0, 7);
  ctx.fillStyle = '#1c1917'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fbbf24'; ctx.stroke();
  txt(ctx, String(card.power), x + w - 15, y + h - 14, 14, '#fde68a', 'center');
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(x + 14 + i * 15, y + h - 12, 4.5, 0, 7);
    ctx.fillStyle = i < card.cost ? '#f59e0b' : '#d6d3d1'; ctx.fill();
  }
  if (opts.badge) {
    rr(ctx, x + 5, y + 36, w - 10, 23, 11); ctx.fillStyle = '#ea580c'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff7ed'; ctx.stroke();
    txt(ctx, opts.badge, x + w / 2, y + 48, 12.5, '#ffffff', 'center');
  }
  ctx.restore();
}
function hearts(ctx, n, x, y, alignRight) {
  for (let i = 0; i < 5; i++) {
    const hx = alignRight ? x - i * 23 : x + i * 23;
    txt(ctx, '♥', hx, y, 19, i < n ? '#fb7185' : '#44403c', 'center');
  }
}
function panel(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2a1450'); g.addColorStop(1, '#170b33');
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#d97706'; ctx.stroke();
}
function intentText(st) {
  if (!st.foeCard) return '';
  return `leads ${st.foeCard.rank} ${SUITS[st.foeCard.suit].key} (${st.foeCard.power})`;
}
function hintText(st) {
  if (!st.foeCard || !st.playerHand.length) return st.banner || '';
  let best = null;
  for (const c of st.playerHand) {
    const eff = c.power + ((c.suit - st.foeCard.suit + 4) % 4 === 3 ? 3 : 0) + (c.suit === st.hive % 4 ? 1 : 0);
    if (!best || eff > best.eff) best = { c, eff };
  }
  const pot = st.foeCard.power + 13;
  return best.eff > st.foeCard.power
    ? `Hint: ${best.c.name} ${best.eff} beats ${st.foeCard.power} — you take pot ${pot}`
    : `Hint: bury ${best.c.name} — blooms back ${best.c.power * 2} in 3 turns`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(st) {
    // deep jewel felt + honeycomb + flower props
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#083b2c'); g.addColorStop(0.55, '#0a5c40'); g.addColorStop(1, '#3b1054');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(251,191,36,.10)'; ctx.lineWidth = 2;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) {
      const cx = 40 + c * 82 + (r % 2) * 41, cy = 40 + r * 92;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = Math.PI / 3 * j + Math.PI / 6; const px = cx + 44 * Math.cos(a), py = cy + 44 * Math.sin(a); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath(); ctx.stroke();
    }
    flower(ctx, 226, 96, 17, '#db2777', '#fde68a'); flower(ctx, 1054, 96, 17, '#f59e0b', '#fff7ed');
    flower(ctx, 226, 768, 15, '#7c3aed', '#fde68a'); flower(ctx, 1054, 768, 15, '#059669', '#fde68a');

    // LEFT panel: rival portrait + keepers + hives
    panel(ctx, 12, 84, 198, 704);
    ctx.beginPath(); ctx.arc(52, 126, 30, 0, 7); ctx.fillStyle = '#f59e0b'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fde68a'; ctx.stroke();
    flower(ctx, 52, 126, 19, '#db2777', '#451a03');
    txt(ctx, KEEPERS[st.keeper].toUpperCase(), 90, 112, 12, '#fde68a');
    txt(ctx, HIVES[st.hive] + ' · rival', 90, 132, 11.5, '#c4b5fd', 'left', 700);
    hearts(ctx, st.foeHearts, 90, 152, false);
    txt(ctx, '⚔ 12 KEEPERS', 26, 182, 16, '#fbbf24');
    KEEPERS.forEach((k, i) => {
      const y = 204 + i * 25, active = i === st.keeper;
      if (active) { rr(ctx, 20, y - 12, 182, 24, 8); ctx.fillStyle = '#7c2d12'; ctx.fill(); ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2; ctx.stroke(); }
      txt(ctx, (i < st.keeper ? '✓ ' : active ? '▶ ' : '· ') + k, 26, y, 12.5, active ? '#ffedd5' : '#d6d3d1');
      txt(ctx, '♥'.repeat(1 + Math.floor(i / 3)), 198, y, 9.5, '#fb7185', 'right');
    });
    txt(ctx, '⬡ 36 HIVES', 26, 518, 16, '#fbbf24');
    for (let i = 0; i < 36; i++) {
      const x = 36 + (i % 6) * 30, y = 544 + Math.floor(i / 6) * 29;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = Math.PI / 3 * j + Math.PI / 6; const px = x + 12.5 * Math.cos(a), py = y + 12.5 * Math.sin(a); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath();
      ctx.fillStyle = i < st.hive ? '#f59e0b' : i === st.hive ? '#ea580c' : '#3f3f46'; ctx.fill();
      ctx.strokeStyle = 'rgba(253,230,138,.5)'; ctx.lineWidth = 1; ctx.stroke();
      if (i === st.hive) txt(ctx, String(st.hive + 1), x, y + 1, 11, '#ffffff', 'center');
    }
    txt(ctx, HIVES[st.hive], 111, 730, 14, '#fde68a', 'center');
    txt(ctx, '3 MODES · CAMPAIGN', 111, 752, 11.5, '#c4b5fd', 'center', 700);
    txt(ctx, '96 cards · 4 suits', 111, 772, 11.5, '#c4b5fd', 'center', 700);

    // RIGHT panel: intent, counter wheel, combos, charms, queue, log
    panel(ctx, 1070, 84, 198, 704);
    rr(ctx, 1080, 94, 178, 74, 10); ctx.fillStyle = '#450a0a'; ctx.fill();
    ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, '⚠ RIVAL INTENDS', 1169, 110, 13.5, '#fca5a5', 'center');
    txt(ctx, intentText(st), 1169, 131, 13, '#ffffff', 'center');
    txt(ctx, SUITS[counterSuit(st.foeCard?.suit ?? 0)].key + ' counters +3 · or bury ×2', 1169, 151, 11, '#fde68a', 'center', 700);
    txt(ctx, 'COUNTER WHEEL +3', 1084, 186, 14, '#fbbf24');
    const wheel = [[1169, 214], [1218, 240], [1169, 266], [1120, 240]];
    ctx.strokeStyle = 'rgba(251,191,36,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(1169, 240, 34, 0, 7); ctx.stroke();
    wheel.forEach(([x, y], i) => {
      ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fillStyle = SUITS[i].color; ctx.fill();
      ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2; ctx.stroke();
      suitGlyph(ctx, i, x, y, 9, '#ffffff');
    });
    txt(ctx, 'HONEY > BERRY > MINT > PLUM >', 1169, 296, 10.5, '#e7e5e4', 'center', 700);
    txt(ctx, 'COMBOS', 1084, 320, 14, '#fbbf24');
    txt(ctx, 'Bloom Pair  streak 2   +4', 1084, 340, 11.5, '#e7e5e4', 'left', 700);
    txt(ctx, 'Bloom Trio  streak 3+  +9', 1084, 358, 11.5, '#e7e5e4', 'left', 700);
    txt(ctx, 'Chain  same suit win   +3', 1084, 376, 11.5, '#e7e5e4', 'left', 700);
    txt(ctx, '✿ 24 CHARMS · ' + st.charmsWon + '/24', 1084, 402, 14, '#fbbf24');
    CHARMS.forEach((c, i) => {
      const x = 1096 + (i % 6) * 30, y = 426 + Math.floor(i / 6) * 30;
      rr(ctx, x - 13, y - 13, 26, 26, 7);
      ctx.fillStyle = i < st.charmsWon ? SUITS[i % 4].color : '#3f3f46'; ctx.fill();
      suitGlyph(ctx, i % 4, x, y, 7.5, i < st.charmsWon ? '#ffffff' : '#71717a');
    });
    txt(ctx, '🌱 BLOOM QUEUE', 1084, 556, 15, '#86efac');
    if (!st.soil.length) txt(ctx, 'bury a card to plant it', 1169, 580, 12, '#c4b5fd', 'center', 700);
    st.soil.slice(0, 3).forEach((s, i) => {
      const y = 580 + i * 38;
      rr(ctx, 1082, y - 16, 174, 33, 9); ctx.fillStyle = SUITS[s.card.suit].dark; ctx.fill();
      ctx.strokeStyle = SUITS[s.card.suit].color; ctx.lineWidth = 2; ctx.stroke();
      txt(ctx, s.card.rank + ' ' + SUITS[s.card.suit].key, 1092, y, 13.5, '#ffffff');
      txt(ctx, s.turns + ' → ×2', 1246, y, 16, '#fbbf24', 'right');
    });
    txt(ctx, '📜 VAULT LOG', 1084, 706, 14, '#fbbf24');
    st.log.slice(0, 2).forEach((l, i) => {
      const words = l.split(' '); let line = '', yy = 728 + i * 30;
      for (const w of words) { if ((line + w).length > 27) { txt(ctx, line, 1084, yy, 10.5, '#d6d3d1', 'left', 600); yy += 13; line = ''; } line += w + ' '; }
      txt(ctx, line, 1084, yy, 10.5, '#d6d3d1', 'left', 600);
    });

    // TOP bar: title + hook + score
    rr(ctx, 218, 10, 844, 66, 16); ctx.fillStyle = '#170b33'; ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, 'BLOOMVAULT', 236, 32, 25, '#fde68a');
    txt(ctx, 'YOU ' + st.playerScore, 236, 59, 15, '#7dd3fc');
    hearts(ctx, st.playerHearts, 330, 59, false);
    rr(ctx, 466, 18, 348, 50, 13); ctx.fillStyle = '#ea580c'; ctx.fill();
    txt(ctx, '🌱 EVERY BURIED CARD', 640, 34, 16.5, '#ffffff', 'center');
    txt(ctx, 'BLOOMS BACK ×2!', 640, 55, 16.5, '#fff7ed', 'center');
    txt(ctx, KEEPERS[st.keeper].toUpperCase() + ' ' + st.foeScore, 1044, 32, 15, '#fda4af', 'right');
    txt(ctx, 'TURN ' + st.turn + ' · TRICKS ' + st.tricksWon + '–' + st.tricksLost + ' · FIRST TO 6', 1044, 59, 12.5, '#fbbf24', 'right', 700);

    // foe hand + hive weather chip
    txt(ctx, KEEPERS[st.keeper].toUpperCase() + ' · ' + HIVES[st.hive].toUpperCase(), 520, 98, 15, '#ffffff', 'center');
    rr(ctx, 742, 86, 300, 26, 13); ctx.fillStyle = SUITS[st.hive % 4].dark; ctx.fill();
    ctx.strokeStyle = SUITS[st.hive % 4].color; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, '☀ HIVE WEATHER: ' + SUITS[st.hive % 4].key + ' +1', 892, 100, 12.5, '#ffffff', 'center');
    st.foeHand.slice(0, 7).forEach((c, i) => drawCard(ctx, c, 252 + i * 112, 116, 100, 136));
    // soil row
    txt(ctx, 'SOIL — BURIED CARDS BLOOM BACK DOUBLED', 640, 270, 14, '#fde68a', 'center');
    if (st.soil.length) st.soil.slice(0, 5).forEach((s, i) => {
      drawCard(ctx, s.card, 400 + i * 100, 282, 88, 116, { badge: '🌱 ' + s.turns + ' → ×2', glow: s.turns === 1 });
    });
    else {
      rr(ctx, 440, 282, 400, 116, 16); ctx.fillStyle = 'rgba(69,26,3,.6)'; ctx.fill();
      ctx.setLineDash([8, 7]); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'EMPTY SOIL — BURY A CARD!', 640, 330, 20, '#fde68a', 'center');
      txt(ctx, 'it returns doubled in 3 turns', 640, 358, 15, '#fef9c3', 'center');
    }
    // clash zone: deck / foe card / VS / pick / pot + action button
    rr(ctx, 262, 414, 104, 142, 13); ctx.fillStyle = '#451a03'; ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
    suitGlyph(ctx, 0, 314, 468, 28, '#fbbf24');
    txt(ctx, 'BLOOMVAULT', 314, 516, 12, '#fde68a', 'center');
    txt(ctx, st.deckLeft + ' DECK · ' + (st.discard || 0) + ' DISCARD', 314, 574, 12.5, '#ffffff', 'center', 700);
    if (st.foeCard) drawCard(ctx, st.foeCard, 468, 414, 106, 144, { glow: true });
    ctx.beginPath(); ctx.arc(640, 486, 29, 0, 7); ctx.fillStyle = '#ea580c'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff7ed'; ctx.stroke();
    txt(ctx, 'VS', 640, 487, 21, '#ffffff', 'center');
    if (st.playerCard && st.screen !== 'table' && st.screen !== 'title') drawCard(ctx, st.playerCard, 706, 414, 106, 144, { glow: true });
    else {
      rr(ctx, 706, 414, 106, 144, 13); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      ctx.setLineDash([8, 7]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'PICK ↓', 759, 486, 18, '#ffffff', 'center');
    }
    rr(ctx, 850, 424, 164, 92, 13); ctx.fillStyle = 'rgba(23,11,51,.85)'; ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, 'POT', 932, 444, 14, '#fde68a', 'center');
    txt(ctx, String((st.foeCard?.power || 0) + 13), 932, 476, 34, '#ffffff', 'center');
    txt(ctx, 'winner scores it', 932, 502, 11.5, '#c4b5fd', 'center', 700);
    rr(ctx, 850, 524, 164, 40, 12); ctx.fillStyle = st.buryMode ? '#059669' : '#ea580c'; ctx.fill();
    ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.5; ctx.stroke();
    txt(ctx, st.buryMode ? '🌱 BURY ×2' : '⚔ PLAY CARD', 932, 545, 17, '#ffffff', 'center');

    // hint / banner bar (real preview math)
    if (st.screen === 'table') {
      rr(ctx, 378, 572, 454, 38, 19); ctx.fillStyle = '#1e3a8a'; ctx.fill();
      ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2; ctx.stroke();
      txt(ctx, hintText(st), 605, 592, 14.5, '#ffffff', 'center');
    }
    // player hand
    txt(ctx, 'YOUR HAND · NECTAR', 470, 628, 15, '#ffffff');
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(668 + i * 22, 628, 7, 0, 7); ctx.fillStyle = i < st.nectar ? '#fbbf24' : 'rgba(255,255,255,.3)'; ctx.fill(); }
    txt(ctx, st.buryMode ? '🌱 BURY MODE ON' : '⚔ ANSWER MODE', 1044, 628, 15, st.buryMode ? '#86efac' : '#ffffff', 'right');
    st.playerHand.slice(0, 7).forEach((c, i) => drawCard(ctx, c, 252 + i * 112, 642, 100, 136,
      { badge: st.buryMode ? 'BURY → ×2' : null }));

    // cover: giant event banner over clash zone only — hands/soil/score stay visible
    if (st.screen === 'title') {
      rr(ctx, 392, 420, 456, 138, 20); ctx.fillStyle = 'rgba(23,11,51,.92)'; ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
      ctx.save();
      ctx.shadowColor = '#ea580c'; ctx.shadowBlur = 26;
      txt(ctx, '×2 BLOOM!', 620, 462, 58, '#fde68a', 'center', 900);
      ctx.restore();
      txt(ctx, 'Lose the trick on purpose — win the vault in 3 turns.', 620, 502, 14.5, '#fef9c3', 'center', 700);
      txt(ctx, '96 cards · 12 keepers · 36 hives · 24 charms · 3 modes', 620, 526, 13, '#ffffff', 'center', 700);
      rr(ctx, 520, 566, 240, 38, 19); ctx.fillStyle = '#059669'; ctx.fill();
      ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 2.5; ctx.stroke();
      txt(ctx, '▶ PLAY VAULT', 640, 586, 19, '#ffffff', 'center');
    } else if (st.screen === 'win' || st.screen === 'loss') {
      const win = st.screen === 'win';
      rr(ctx, 372, 252, 496, 196, 22); ctx.fillStyle = win ? 'rgba(6,78,59,.95)' : 'rgba(69,10,10,.95)'; ctx.fill();
      ctx.strokeStyle = win ? '#34d399' : '#f87171'; ctx.lineWidth = 4; ctx.stroke();
      txt(ctx, win ? '🏆 VAULT BLOOMED!' : '🥀 VAULT WILTED', 620, 296, 38, '#ffffff', 'center', 900);
      txt(ctx, `You ${st.playerScore} — ${st.foeScore} ${KEEPERS[st.keeper]}`, 620, 340, 21, '#fde68a', 'center');
      txt(ctx, `Tricks ${st.tricksWon}–${st.tricksLost} · Blooms ${st.blooms} · Best streak ×${st.bestStreak}`, 620, 372, 15.5, '#ffffff', 'center', 700);
      txt(ctx, win ? HIVES[st.hive] + ' taken — next hive unlocked!' : KEEPERS[st.keeper] + ' keeps ' + HIVES[st.hive], 620, 400, 14.5, '#fef9c3', 'center', 700);
      rr(ctx, 520, 566, 240, 38, 19); ctx.fillStyle = '#ea580c'; ctx.fill();
      ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 2.5; ctx.stroke();
      txt(ctx, win ? '▶ NEXT HIVE' : '↻ REMATCH', 640, 586, 19, '#ffffff', 'center');
    }
  }
  return { draw };
}
