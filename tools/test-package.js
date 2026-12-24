// Run with NODE_PATH pointing to a Playwright installation: node tools/test-package.js
// Uses a temporary browser profile; never connects to a board or cloud database.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    for (const game of ['cricket', 'aroundtheclock', 'baseball', 'demolish', 'sink-to-zero']) {
      const file = { aroundtheclock: 'around-the-clock', demolish: 'Demolish' }[game] || game;
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.stack || e.message));
      await page.route(/^https?:/, route => route.abort());
      await page.addInitScript(() => {
        Element.prototype.requestFullscreen = () => Promise.resolve();
        document.exitFullscreen = () => Promise.resolve();
        window.WebSocket = class { close() {} };
        window.DARTBOT_CONFIG = { neonEnabled: false };
        localStorage.clear();
      });
      await page.goto(pathToFileURL(path.resolve(__dirname, '..', 'games', file + '.html')).href);
      const replay = await page.evaluate(async game => {
        gameActive = true;
        turnEnded = false;
        seenThrows = 0;
        players = [{ name: 'Alan', isCpu: false }];
        if (game === 'demolish' || game === 'sink-to-zero') cp = 0;
        else { currentPlayer = 0; winnerIdx = -1; }
        const scored = [];
        const original = registerDart;
        registerDart = (...args) => scored.push(args.map(a => a && a.name).find(Boolean));
        const message = { type: 'state', data: { numThrows: 3, throws:
          ['S20', 'T20', 'D20'].map((name, i) => ({ segment: { name, number: 20, multiplier: [1, 3, 2][i] } })) } };
        handleWS(message);
        handleWS(message);
        const replayed = scored.slice();
        seenThrows = 0;
        scored.length = 0;
        handleWS({ type: 'state', data: { numThrows: 3, throws: [] } });
        await new Promise(resolve => setTimeout(resolve, 750));
        const missingCount = scored.length;
        registerDart = original;
        return { scored: replayed, seenThrows, missingCount };
      }, game);
      assert.deepEqual(replay, { scored: ['S20', 'T20', 'D20'], seenThrows: 3, missingCount: 3 }, game + ': ordered replay, duplicates and missing segments');
      const stats = await page.evaluate(async game => {
        testMode = true;
        const before = JSON.stringify(localStorage);
        if (game === 'demolish' || game === 'sink-to-zero') await saveX01Stat('Test', 'sco', true, 100, 3, false);
        else if (game === 'baseball') savePlayerStat('Test', 'sco', true, 4, 5, 15, false);
        else await savePlayerStat('Test', 'sco', true, 3, 3, false);
        return before === JSON.stringify(localStorage);
      }, game);
      assert.equal(stats, true, game + ': test mode must not write player statistics');
      const isolated = await page.evaluate(async game => {
        testMode = false;
        const legacy = { Legacy: { games: 7, wins: 3, marks: 42, darts: 99, x01_games: 9, x01_points: 500, x01_darts: 30 } };
        localStorage.setItem('dartbot_players', JSON.stringify(legacy));
        const queries = [];
        if (game !== 'baseball') sql = async (strings, ...values) => { queries.push(strings.join('?')); return []; };
        if (game === 'demolish' || game === 'sink-to-zero') await saveX01Stat('Alan', 'sco', true, 100, 3, false);
        else if (game === 'aroundtheclock') {
          variant = 'classic'; await savePlayerStat('Alan', 'sco', true, 3, 3, false);
          variant = 'scoreattack'; await savePlayerStat('Dave', 'eng', false, 1, 3, false);
        }
        const shared = JSON.parse(localStorage.getItem('dartbot_players'));
        return { legacyPreserved: JSON.stringify(shared.Legacy) === JSON.stringify(legacy.Legacy),
          queries, newRecord: shared.Alan || null,
          classic: JSON.parse(localStorage.getItem('dartbot_atc_players_classic_v2') || '{}'),
          attack: JSON.parse(localStorage.getItem('dartbot_atc_players_scoreattack_v2') || '{}') };
      }, game);
      assert.equal(isolated.legacyPreserved, true, game + ': legacy records are retained');
      if (game === 'aroundtheclock') {
        assert.equal(isolated.classic.Alan.games, 1);
        assert.equal(isolated.attack.Dave.games, 1);
        assert.equal(isolated.attack.Alan, undefined);
        assert(isolated.queries.every(q => q.includes('dartbot_atc_stats') && !q.includes('INSERT INTO players')));
      }
      if (game === 'demolish' || game === 'sink-to-zero') {
        const prefix = game === 'demolish' ? 'demolish' : 'sink';
        assert.equal(isolated.newRecord[prefix + '_games'], 1);
        assert.equal(isolated.newRecord.x01_games, undefined);
        assert(isolated.queries.every(q => q.includes(prefix + '_games') && !q.includes('x01_games')));
      }
      await page.reload();
      await page.evaluate(game => {
        voiceEnabled = false;
        sfxEnabled = false;
        if (game === 'demolish' || game === 'sink-to-zero') {
          addHumanPlayer('Alan', 'sco'); addHumanPlayer('Dave', 'eng');
        } else if (game === 'cricket') {
          for (const name of ['Alan', 'Dave']) {
            document.getElementById('new-human-name').value = name;
            confirmAddHuman();
          }
        } else { addHuman('Alan', 'sco'); addHuman('Dave', 'eng'); }
        startGame();
      }, game);
      await page.waitForTimeout(750);
      const first = await page.evaluate(game => {
        const i = game === 'demolish' || game === 'sink-to-zero' ? cp : currentPlayer;
        manualDart(20);
        return i;
      }, game);
      await page.evaluate(() => advanceTurn());
      await page.waitForTimeout(750);
      const recovery = await page.evaluate(game => {
        restorePreviousTurn();
        undoLastDart();
        const i = game === 'demolish' || game === 'sink-to-zero' ? cp : currentPlayer;
        const p = players[i];
        const before = p.dartsThrown === undefined ? p.totalDartsThrown : p.dartsThrown;
        handleWS({ type: 'state', data: { numThrows: 1, throws: [{ segment: { name: 'T20', number: 20, multiplier: 3 } }] } });
        const after = p.dartsThrown === undefined ? p.totalDartsThrown : p.dartsThrown;
        return { i, before, after, active: gameActive };
      }, game);
      assert.deepEqual(recovery, { i: first, before: 0, after: 0, active: true }, game + ': back turn, undo, stale-event suppression');
      await page.evaluate(() => advanceTurn());
      await page.waitForTimeout(750);
      const resumed = await page.evaluate(game => {
        const count = () => {
          const p = players[game === 'demolish' || game === 'sink-to-zero' ? cp : currentPlayer];
          return p.dartsThrown === undefined ? p.totalDartsThrown : p.dartsThrown;
        };
        const old = { type: 'state', data: { numThrows: 1, throws: [{ segment: { name: 'S20', number: 20, multiplier: 1 } }] } };
        const before = count();
        handleWS(old);
        const blocked = count() === before;
        handleWS({ type: 'state', data: { numThrows: 0, throws: [], event: 'Takeout finished' } });
        handleWS(old);
        const accepted = count() - before;
        undoLastDart();
        return { blocked, accepted };
      }, game);
      assert.deepEqual(resumed, { blocked: true, accepted: 1 }, game + ': physical clearance resumes new-visit input');
      if (['aroundtheclock', 'baseball'].includes(game)) {
        const reversed = await page.evaluate(async game => {
          manualDart(20);
          const before = JSON.stringify(localStorage);
          winnerIdx = currentPlayer;
          gameActive = false;
          goToWinner();
          await backFromWinner();
          const saved = getSavedPlayers();
          return { active: gameActive, winnerIdx, darts: currentDarts.length,
            totalGames: Object.values(saved).reduce((sum, p) => sum + p.games, 0) };
        }, game);
        assert.deepEqual(reversed, { active: true, winnerIdx: -1, darts: 0, totalGames: 0 }, game + ': false-win recovery reverses records');
      }
      const clipped = await page.evaluate(() => Array.from(document.querySelectorAll('#game button'))
        .filter(b => b.offsetWidth && b.offsetHeight)
        .filter(b => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.right > innerWidth + 1; })
        .map(b => b.textContent.trim()));
      await page.screenshot({ path: path.join(require('node:os').tmpdir(), 'dartbot-package-' + game + '.png') });
      assert.deepEqual(clipped, [], game + ': controls fit 1080p');
      if (game === 'cricket') {
        await page.evaluate(() => setEnhancedGraphics(true));
        const clippedEnhanced = await page.evaluate(() => Array.from(document.querySelectorAll('#game button'))
          .filter(b => b.offsetWidth && b.offsetHeight)
          .filter(b => { const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 || r.right > innerWidth + 1; })
          .map(b => b.textContent.trim()));
        await page.screenshot({ path: path.join(require('node:os').tmpdir(), 'dartbot-package-cricket-enhanced.png') });
        assert.deepEqual(clippedEnhanced, [], 'Cricket enhanced controls fit 1080p');
      }
      assert.deepEqual(errors, [], game + ': page errors');
      console.log('PASS ' + game + ': replay, test-mode statistics, turn recovery, stale events, 1080p controls');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
