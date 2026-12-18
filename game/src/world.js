// BLOOMVAULT world — bury a card, it blooms back doubled in 3 turns.
// 96 named cards (4 suits x 12 ranks x 2 printings), 12 keepers,
// 36 hives, 24 charms, 3 modes (Campaign / Endless / Daily Vault).
export const SUITS = [
  { key: 'HONEY', color: '#f59e0b', dark: '#92400e', pale: '#fef3c7' },
  { key: 'BERRY', color: '#db2777', dark: '#831843', pale: '#fce7f3' },
  { key: 'MINT',  color: '#059669', dark: '#064e3b', pale: '#d1fae5' },
  { key: 'PLUM',  color: '#7c3aed', dark: '#4c1d95', pale: '#ede9fe' },
];
export const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K'];
const EPITHETS = ['Amber','Velvet','Clover','Dusk','Golden','Scarlet','Meadow','Violet','Honeyed','Ruby','Jade','Royal'];
export const KEEPERS = [
  'Pippa Pollen','Old Bram','Sister Sorrel','Captain Comb','Madame Moth','Brother Basil',
  'The Gravekeeper','Lady Marigold','Doctor Drone','Widow Wisteria','King Clover','The Vaultkeeper',
];
export const HIVES = Array.from({ length: 36 }, (_, i) =>
  ['Clover Row','Amber Steps','Berry Vault','Mint Arcade','Plum Hollow','Sun Comb'][i % 6] + ' ' + (Math.floor(i / 6) + 1));
export const ABILITIES = ['+2 nectar', 'heal 1', '+5 score', 'foe -4'];
export const counterSuit = (suit) => (suit + 3) % 4; // suit that beats `suit` (+3)
export const CHARMS = Array.from({ length: 24 }, (_, i) =>
  ['Pollen Bell','Glass Seed','Wax Key','Berry Charm','Mint Sigil','Plum Token'][i % 6] + ' ' + 'I II III IV'.split(' ')[Math.floor(i / 6)]);

let uid = 0;
export function makeCard(suit, rankIdx, printing = 0) {
  const power = rankIdx + 2; // 2..13
  return {
    id: uid++, suit, rankIdx, rank: RANKS[rankIdx], power,
    cost: Math.max(1, Math.round(power / 4)),
    name: EPITHETS[rankIdx] + ' ' + SUITS[suit].key.charAt(0) + SUITS[suit].key.slice(1).toLowerCase() + (printing ? ' II' : ''),
  };
}
export function buildDeck(rng) {
  const deck = [];
  for (let p = 0; p < 2; p++) for (let s = 0; s < 4; s++) for (let r = 0; r < 12; r++) deck.push(makeCard(s, r, p));
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck; // 96 cards
}

export function createWorld(rng = Math.random) {
  const st = {
    screen: 'title', keeper: 11, hive: 17, turn: 1, mode: 'Campaign',
    playerScore: 0, foeScore: 0, tricksWon: 0, tricksLost: 0,
    playerHearts: 5, foeHearts: 5, nectar: 6, foeNectar: 6,
    playerHand: [], foeHand: [], deck: [], deckLeft: 96,
    playerCard: null, foeCard: null, soil: [], // {card, turns, owner}
    buryMode: false, banner: '', log: [], streak: 0, bestStreak: 0, blooms: 0,
    charmsWon: 14, discard: 0, lastWinSuit: -1, comboBonus: 0,
  };
  function draw(hand, n) { while (hand.length < n && st.deck.length) hand.push(st.deck.pop()); st.deckLeft = st.deck.length; }
  function startMatch(keeper = 11) {
    st.keeper = keeper; st.deck = buildDeck(rng);
    st.playerHand = []; st.foeHand = []; st.soil = [];
    st.playerScore = 0; st.foeScore = 0; st.tricksWon = 0; st.tricksLost = 0;
    st.playerHearts = 5; st.foeHearts = 5; st.nectar = 6; st.foeNectar = 6;
    st.turn = 1; st.streak = 0; st.blooms = 0; st.discard = 0; st.lastWinSuit = -1; st.playerCard = null; st.foeCard = null;
    st.log = []; st.banner = KEEPERS[keeper].toUpperCase() + ' LEADS — PLAY OR BURY?';
    draw(st.playerHand, 7); draw(st.foeHand, 7);
    foeLead();
    return st;
  }
  function foeLead() {
    // Keeper leads a card scaled by keeper tier; stronger keepers lead higher.
    const sorted = [...st.foeHand].sort((a, b) => a.power - b.power);
    const idx = Math.min(sorted.length - 1, Math.floor((st.keeper / 14) * sorted.length + rng() * 2));
    st.foeCard = sorted[idx]; st.foeCard.power += Math.floor(st.keeper / 3); // keeper aura, shown on card
    if (rng() < 0.25 + st.keeper * 0.02 && st.soil.filter(x => x.owner === 'foe').length < 2) {
      st.soil.push({ card: sorted[sorted.length - 1], turns: 3, owner: 'foe' });
    }
    st.foeHand = st.foeHand.filter(c => c !== st.foeCard);
  }
  function tickSoil() {
    const bloomed = [];
    for (const s of st.soil) { s.turns--; if (s.turns <= 0) bloomed.push(s); }
    st.soil = st.soil.filter(s => s.turns > 0);
    for (const s of bloomed) {
      const gain = s.card.power * 2;
      if (s.owner === 'you') { st.playerScore += gain; st.blooms++; st.log.unshift(`BLOOM! buried ${s.card.rank} ${SUITS[s.card.suit].key} returns +${gain}`); }
      else { st.foeScore += gain; st.log.unshift(`Keeper bloom: ${s.card.rank} ${SUITS[s.card.suit].key} +${gain}`); }
    }
  }
  function endCheck() {
    if (st.foeHearts <= 0 || st.tricksWon >= 6 || st.playerScore >= 260) { st.screen = 'win'; return true; }
    if (st.playerHearts <= 0 || st.tricksLost >= 6 || st.foeScore >= 260) { st.screen = 'loss'; return true; }
    if (st.turn > 18) { st.screen = st.playerScore >= st.foeScore ? 'win' : 'loss'; return true; }
    return false;
  }
  // Player acts: bury=true plants the card (blooms x2 in 3 turns, trick conceded
  // unless foe card is weak); bury=false answers it head-on. Suit that beats foe
  // suit in the cycle HONEY>BERRY>MINT>PLUM>HONEY gets +3.
  function playCard(i, bury = false) {
    if (st.screen !== 'table' && st.screen !== 'title') return st;
    st.screen = 'table';
    const card = st.playerHand[i]; if (!card) return st;
    st.playerHand.splice(i, 1); st.playerCard = card;
    const foe = st.foeCard;
    if (bury) {
      st.soil.push({ card, turns: 3, owner: 'you' });
      st.foeScore += foe.power + 6; st.streak = 0; st.lastWinSuit = -1; // burying concedes points, not a trick
      st.log.unshift(`You bury ${card.rank} ${SUITS[card.suit].key} — blooms x2 in 3 turns`);
    } else {
      const beats = (card.suit - foe.suit + 4) % 4 === 3; // cycle advantage
      const hiveBonus = card.suit === st.hive % 4 ? 1 : 0; // hive weather: favoured suit +1
      const mine = card.power + (beats ? 3 : 0) + hiveBonus;
      if (mine > foe.power) {
        st.streak++;
        const combo = (st.streak === 2 ? 4 : st.streak >= 3 ? 9 : 0) + (card.suit === st.lastWinSuit ? 3 : 0);
        st.comboBonus = combo; st.lastWinSuit = card.suit;
        const gain = foe.power + 4 + combo;
        st.playerScore += gain; st.tricksWon++;
        if (card.suit === 0) st.nectar = Math.min(10, st.nectar + 2);
        else if (card.suit === 1) { if (st.playerHearts < 5) st.playerHearts++; else st.playerScore += 3; }
        else if (card.suit === 2) st.playerScore += 5;
        else st.foeScore = Math.max(0, st.foeScore - 4);
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        if (st.tricksWon % 2 === 0) st.foeHearts--;
        st.log.unshift(`Your ${card.rank} ${SUITS[card.suit].key} (${mine}) beats ${foe.rank} ${SUITS[foe.suit].key} (${foe.power}) +${gain}`);
      } else {
        st.foeScore += card.power + 8; st.tricksLost++; st.streak = 0; st.lastWinSuit = -1;
        if (st.tricksLost % 2 === 0) st.playerHearts--;
        st.soil.push({ card, turns: 3, owner: 'you' }); // even losers bloom
        st.log.unshift(`${foe.rank} ${SUITS[foe.suit].key} (${foe.power}) beats your ${card.rank} — it blooms in 3`);
      }
    }
    st.discard += 2; tickSoil();
    st.turn++;
    draw(st.playerHand, 7); draw(st.foeHand, 7);
    if (!endCheck()) { foeLead(); st.banner = KEEPERS[st.keeper].toUpperCase() + ' LEADS ' + st.foeCard.rank + ' ' + SUITS[st.foeCard.suit].key + ' (' + st.foeCard.power + ') — ANSWER OR BURY!'; }
    st.log = st.log.slice(0, 4);
    return st;
  }
  function intent() {
    if (!st.foeCard) return '';
    const cs = SUITS[counterSuit(st.foeCard.suit)].key;
    return `leads ${st.foeCard.rank} ${SUITS[st.foeCard.suit].key} (${st.foeCard.power}) — ${cs} counters +3, or bury & bloom ×2`;
  }
  function hint() {
    if (!st.foeCard || !st.playerHand.length) return '';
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
  return { state: st, startMatch, playCard, draw, intent, hint };
}
