/**
 * Test Suite: Referee Cards System (Tarjeta Blanca & Tarjeta Amarilla)
 *
 * Verifies:
 * 1. SQL migration & schema contracts (supabase_migration_tarjetas.sql, supabase_schema.sql).
 * 2. normalizeMatchCards, matchToDb, matchFromDb (NULL when 0 cards, legacy compatibility).
 * 3. Live Scoreboard card logic: White (+0 OH), Yellow (+1 OH to rival), undo, timer guard, Reset.
 * 4. finishAndSaveLiveCombat persists tarjetas (null vs populated) and resets bout cards.
 * 5. Medallero "El más Tarjetero" in LeagueBadgesService (empty state, winner, ties, legacy null).
 * 6. Ranking tiebreaker: fewer total cards first, then fewer yellow cards.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

// --- DOM Mock ---
class ClassListMock {
  constructor() { this._set = new Set(); }
  add(...tokens) { for (const t of tokens) this._set.add(t); }
  remove(...tokens) { for (const t of tokens) this._set.delete(t); }
  contains(token) { return this._set.has(token); }
  toggle(token, force) {
    if (force === true) { this._set.add(token); return true; }
    if (force === false) { this._set.delete(token); return false; }
    if (this._set.has(token)) { this._set.delete(token); return false; }
    this._set.add(token); return true;
  }
}

class MockElement {
  constructor(id, tagName = 'div') {
    this.id = id;
    this.tagName = tagName;
    this.innerHTML = '';
    this.textContent = '';
    this.value = '';
    this.className = '';
    this.disabled = false;
    this.attributes = {};
    this.classList = new ClassListMock();
  }
  setAttribute(name, val) { this.attributes[name] = String(val); }
  getAttribute(name) { return this.attributes[name] !== undefined ? this.attributes[name] : null; }
  addEventListener() {}
  removeEventListener() {}
}

const mockElements = {};
function getOrCreateMockElement(id, tagName = 'div') {
  if (!mockElements[id]) mockElements[id] = new MockElement(id, tagName);
  return mockElements[id];
}

global.window = global;
global.window.addEventListener = () => {};
global.document = {
  getElementById: (id) => getOrCreateMockElement(id),
  createElement: (tag) => new MockElement('mock-' + Date.now(), tag),
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {}
};
global.localStorage = {
  _store: {},
  getItem: (k) => global.localStorage._store[k] || null,
  setItem: (k, v) => { global.localStorage._store[k] = String(v); },
  removeItem: (k) => { delete global.localStorage._store[k]; }
};
global.confirm = () => true;
global.alert = () => {};

const { LeagueBadgesService, BADGE_DEFINITIONS } = require(path.join(__dirname, 'badges.js'));

let appSource = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
appSource = appSource.replace(
  /window\.addEventListener\('DOMContentLoaded'[\s\S]*$/,
  'module.exports = { LudoSportApp };'
);
const appModule = new module.constructor();
appModule._compile(appSource, 'app.js');
const { LudoSportApp } = appModule.exports;

function createTestApp(fencers = null) {
  const instance = Object.create(LudoSportApp.prototype);
  instance.currentMonthKey = '122026';
  instance.isAdmin = false;
  instance.isTestMode = false;
  instance.rankingAcademyFilter = 'all';
  instance.fencers = fencers || [
    { id: 'f-1', name: 'Ana', rank: 'Inizziato', color: 'cyan', academy: 'Almería' },
    { id: 'f-2', name: 'Beto', rank: 'Inizziato', color: 'rose', academy: 'Almería' },
    { id: 'f-3', name: 'Carlos', rank: 'Inizziato', color: 'emerald', academy: 'Almería' }
  ];
  instance.matches = [];
  instance.availableMonths = ['122026'];
  instance.saveLocalCache = () => {};
  instance.renderAll = () => {};
  instance.syncMatchToSupabase = () => {};
  instance.liveFighterAId = 'f-1';
  instance.liveFighterBId = 'f-2';
  instance.liveScoreA = 0;
  instance.liveScoreB = 0;
  instance.liveCardsA = { blancas: 0, amarillas: 0 };
  instance.liveCardsB = { blancas: 0, amarillas: 0 };
  instance.timerBaseSeconds = 90;
  instance.timerSeconds = 90;
  instance.timerInterval = null;
  instance.timerRunning = false;
  instance.timerStarted = false;
  instance.isSoundEnabled = false;
  instance.playBeep = () => {};
  instance.showToast = () => {};
  return instance;
}

console.log('--- RUNNING REFEREE CARDS TESTS ---');

// 1. SQL migration & schema contracts
const migrationSql = fs.readFileSync(path.join(__dirname, 'supabase_migration_tarjetas.sql'), 'utf8');
const schemaSql = fs.readFileSync(path.join(__dirname, 'supabase_schema.sql'), 'utf8');
assert(migrationSql.includes('ALTER TABLE public.matches'), 'Migration must alter public.matches');
assert(migrationSql.includes('ADD COLUMN IF NOT EXISTS tarjetas JSONB DEFAULT NULL'), 'Migration must add nullable tarjetas JSONB');
assert(schemaSql.includes('tarjetas JSONB DEFAULT NULL'), 'Schema must define tarjetas JSONB DEFAULT NULL');
console.log('✓ 1. SQL migration & schema contracts verified');

// 2. Serialization & backwards compatibility (null / legacy)
const app = createTestApp();
assert.strictEqual(app.normalizeMatchCards(null), null);
assert.strictEqual(app.normalizeMatchCards(undefined), null);
assert.strictEqual(app.normalizeMatchCards({ alfa: { blancas: 0, amarillas: 0 }, beta: { blancas: 0, amarillas: 0 } }), null);
assert.deepStrictEqual(
  app.normalizeMatchCards({ alfa: { blancas: 1, amarillas: 0 }, beta: { blancas: 0, amarillas: 2 } }),
  { alfa: { blancas: 1, amarillas: 0 }, beta: { blancas: 0, amarillas: 2 } }
);

const dbRowLegacy = {
  id: 'm-legacy',
  date: '2026-12-01',
  fighter_a_id: 'f-1',
  fighter_a_name: 'Ana',
  fighter_b_id: 'f-2',
  fighter_b_name: 'Beto',
  result: 'VICTORY_A',
  points_a: 3,
  points_b: 0,
  winner: 'Ana',
  score_a: 3,
  score_b: 1,
  tarjetas: null,
  month_key: '122026',
  timestamp: '2026-12-01T10:00:00Z'
};
const parsedLegacy = app.matchFromDb(dbRowLegacy);
assert.strictEqual(parsedLegacy.tarjetas, null);
assert.strictEqual(app.matchToDb(parsedLegacy).tarjetas, null);

const matchWithCards = {
  ...parsedLegacy,
  id: 'm-cards',
  tarjetas: { alfa: { blancas: 1, amarillas: 0 }, beta: { blancas: 0, amarillas: 1 } }
};
assert.deepStrictEqual(app.matchToDb(matchWithCards).tarjetas, {
  alfa: { blancas: 1, amarillas: 0 },
  beta: { blancas: 0, amarillas: 1 }
});
console.log('✓ 2. DB serialization & legacy null compatibility verified');

// 3. Live Scoreboard Card Logic (White = 0 OH, Yellow = +1 OH rival, Undo, Timer Guard, Reset)
app.adjustLiveCard('A', 'blancas', 1);
assert.strictEqual(app.liveCardsA.blancas, 1);
assert.strictEqual(app.liveScoreA, 0, 'White card on A must not alter A score');
assert.strictEqual(app.liveScoreB, 0, 'White card on A must not alter B score');

app.adjustLiveCard('A', 'amarillas', 1);
assert.strictEqual(app.liveCardsA.amarillas, 1);
assert.strictEqual(app.liveScoreB, 1, 'Yellow card on A must add +1 OH to rival B');
assert.strictEqual(app.liveScoreA, 0);

app.adjustLiveCard('B', 'amarillas', 1);
assert.strictEqual(app.liveCardsB.amarillas, 1);
assert.strictEqual(app.liveScoreA, 1, 'Yellow card on B must add +1 OH to rival A');

// Undo yellow on A -> subtracts 1 OH from B
app.adjustLiveCard('A', 'amarillas', -1);
assert.strictEqual(app.liveCardsA.amarillas, 0);
assert.strictEqual(app.liveScoreB, 0, 'Undoing yellow on A must subtract 1 OH from B');

// Timer guard blocks card actions
app.timerRunning = true;
app.adjustLiveCard('B', 'blancas', 1);
assert.strictEqual(app.liveCardsB.blancas, 0, 'Cards must be blocked while timer is running');
app.timerRunning = false;

// Reset clears cards and OH scores
app.resetLiveTimer();
assert.deepStrictEqual(app.liveCardsA, { blancas: 0, amarillas: 0 });
assert.deepStrictEqual(app.liveCardsB, { blancas: 0, amarillas: 0 });
assert.strictEqual(app.liveScoreA, 0, 'Reset must clear OH score A');
assert.strictEqual(app.liveScoreB, 0, 'Reset must clear OH score B');
console.log('✓ 3. Live card logic (White/Yellow/+1 OH rival/Undo/Timer guard/Reset) verified');

// 4. finishAndSaveLiveCombat saves null when 0 cards and JSONB when cards exist
(async () => {
  await app.finishAndSaveLiveCombat();
  assert.strictEqual(app.matches.length, 1);
  assert.strictEqual(app.matches[0].tarjetas, null, 'Match with 0 cards must save tarjetas = null');

  app.liveFighterAId = 'f-1';
  app.liveFighterBId = 'f-3';
  app.adjustLiveCard('A', 'blancas', 1);
  app.adjustLiveCard('B', 'amarillas', 1);
  await app.finishAndSaveLiveCombat();
  assert.strictEqual(app.matches.length, 2);
  assert.deepStrictEqual(app.matches[0].tarjetas, {
    alfa: { blancas: 1, amarillas: 0 },
    beta: { blancas: 0, amarillas: 1 }
  });
  assert.deepStrictEqual(app.liveCardsA, { blancas: 0, amarillas: 0 }, 'Cards must reset after saving');
  assert.deepStrictEqual(app.liveCardsB, { blancas: 0, amarillas: 0 }, 'Cards must reset after saving');
  console.log('✓ 4. finishAndSaveLiveCombat tarjetas persistence & reset verified');

  // 5. Medallero "El más Tarjetero"
  const badgesEmpty = LeagueBadgesService.calculateMonthlyBadges(
    [{ fighterAId: 'f-1', fighterBId: 'f-2', result: 'VICTORY_A', scoreA: 2, scoreB: 0, tarjetas: null }],
    app.fencers,
    '122026'
  );
  const cardsBadgeEmpty = badgesEmpty.find(b => b.id === 'most_cards');
  assert(cardsBadgeEmpty, 'MOST_CARDS badge must exist');
  assert.strictEqual(cardsBadgeEmpty.title, 'El más Tarjetero');
  assert.strictEqual(cardsBadgeEmpty.hasWinner, false);
  assert(cardsBadgeEmpty.emptyStateText.includes('En disputa'));

  const badgesActive = LeagueBadgesService.calculateMonthlyBadges(
    [
      {
        fighterAId: 'f-1',
        fighterBId: 'f-2',
        result: 'VICTORY_A',
        scoreA: 3,
        scoreB: 1,
        tarjetas: { alfa: { blancas: 1, amarillas: 0 }, beta: { blancas: 1, amarillas: 2 } }
      }
    ],
    app.fencers,
    '122026'
  );
  const cardsBadgeWinner = badgesActive.find(b => b.id === 'most_cards');
  assert.strictEqual(cardsBadgeWinner.hasWinner, true);
  assert.strictEqual(cardsBadgeWinner.winners[0].fencerId, 'f-2');
  assert.strictEqual(cardsBadgeWinner.winners[0].value, 3);
  console.log('✓ 5. Medallero "El más Tarjetero" verified');

  // 6. Ranking tiebreaker: equal PTS, V, DIF, PF, PJ -> fewer total cards ranks first; equal total -> fewer yellow first
  const tieApp = createTestApp([
    { id: 'f-a', name: 'Alpha', rank: 'Inizziato', color: 'cyan', academy: 'Almería' },
    { id: 'f-b', name: 'Beta', rank: 'Inizziato', color: 'rose', academy: 'Almería' },
    { id: 'f-c', name: 'Gamma', rank: 'Inizziato', color: 'emerald', academy: 'Almería' },
    { id: 'f-d', name: 'Delta', rank: 'Inizziato', color: 'amber', academy: 'Almería' }
  ]);
  // Each pair draws 1-1 against a dummy or each other? Let's pair (f-a vs f-b) 1-1 and (f-c vs f-d) 1-1:
  // All 4 have: PJ=1, V=0, E=1, D=0, PF=1, PC=1, DIF=0, PTS=1.
  // Cards:
  // - f-a: 1 white, 1 yellow (total 2, yellow 1)
  // - f-b: 0 white, 2 yellow (total 2, yellow 2)
  // - f-c: 1 white, 0 yellow (total 1, yellow 0)
  // - f-d: 0 white, 0 yellow (total 0, yellow 0, tarjetas: null)
  tieApp.matches = [
    {
      id: 'm-1',
      fighterAId: 'f-a',
      fighterBId: 'f-b',
      result: 'DRAW',
      scoreA: 1,
      scoreB: 1,
      tarjetas: { alfa: { blancas: 1, amarillas: 1 }, beta: { blancas: 0, amarillas: 2 } }
    },
    {
      id: 'm-2',
      fighterAId: 'f-c',
      fighterBId: 'f-d',
      result: 'DRAW',
      scoreA: 1,
      scoreB: 1,
      tarjetas: { alfa: { blancas: 1, amarillas: 0 }, beta: { blancas: 0, amarillas: 0 } }
    }
  ];
  const standings = tieApp.calculateStandings('all');
  assert.deepStrictEqual(
    standings.map(s => s.fencer.id),
    ['f-d', 'f-c', 'f-a', 'f-b'],
    'Expected order: f-d (0 cards), f-c (1 card), f-a (2 cards, 1 yellow), f-b (2 cards, 2 yellow)'
  );
  console.log('✓ 6. Ranking tiebreaker (total cards asc, yellow cards asc) verified');
  console.log('ALL REFEREE CARDS TESTS PASSED!');
})();
