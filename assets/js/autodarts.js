// ═══════════════════════════════════════════════════════════
//  autodarts.js — Autodarts WebSocket connection
//  Shared across all DartBot games.
//
//  Usage:
//    1. Define handleWS(data) in your game file.
//    2. Call initAutodarts(handleWS) on DOMContentLoaded.
// ═══════════════════════════════════════════════════════════

const AUTODARTS_WS_PATHS = [
  'ws://localhost:3180/api/events',
  'ws://localhost:3180/events',
  'ws://localhost:3180/'
];

let _ws = null, _wsIdx = 0, _wsHandler = null;
let _boardCount = 0, _boardThrows = [];  // darts the board last reported
let _boardHold = null;                   // { count, darts } while input is held
let _boardReconnected = false;           // connection dropped since the last report
let _wsOpen = false;                     // the hold banner only shows while connected

// Where a dart sits on the board identifies it; null if the board didn't say.
function _dartKey(t) {
  const c = t && t.coords;
  return c && c.x !== undefined && c.y !== undefined ? `${c.x}|${c.y}` : null;
}

// Manual recovery must not replay the previous visit into the next player.
// Track physical removal even while a game is ignoring input for correction.
function boardInputBlocked(data) {
  if (!data || data.type !== 'state') return false;
  const d = data.data || {};
  const throws = Array.isArray(d.throws) ? d.throws : [];
  if (d.numThrows === 0 && !throws.length) { _boardCount = 0; _boardThrows = []; }
  else if (d.numThrows > 0 || throws.length) {
    _boardCount = Math.max(d.numThrows || 0, throws.length);
    _boardThrows = throws;
  } else return !!_boardHold;  // says nothing about darts

  if (!_boardHold) { _boardReconnected = false; return false; }
  // Board empty: release, but still swallow this clearing message.
  if (!_boardCount) { _releaseBoardHold(); return true; }

  // A takeout can be missed (dropped connection), so also release on positive
  // proof of a new visit: every held dart and every dart shown has a position,
  // none match, and the count fell or the connection dropped.
  const held = _boardHold.darts;
  const keys = throws.map(_dartKey);
  const allNew = keys.length > 0 && held.length === _boardHold.count &&
    keys.every(k => k && !held.includes(k));
  if (allNew && (_boardCount < _boardHold.count || _boardReconnected)) {
    _releaseBoardHold();
    return false;
  }
  _showBoardHold(true);
  return true;
}
function holdBoardInputUntilClear() {
  _boardHold = _boardCount
    ? { count: _boardCount, darts: _boardThrows.map(_dartKey).filter(Boolean) }
    : null;
  _showBoardHold(!!_boardHold);
}
function _releaseBoardHold() {
  _boardHold = null;
  _boardReconnected = false;
  _showBoardHold(false);
}

// Solid banner, readable from the oche. Only visible over a live game screen.
function _showBoardHold(show) {
  show = show && _wsOpen;
  let el = document.getElementById('board-hold-msg');
  if (!el) {
    if (!show) return;
    const css = document.createElement('style');
    // Slim, at the foot of the play area (left of the 260px side panel), so
    // names, scores and buttons stay visible. Baseball's line score is down
    // there, so on that page it sits over the top-left logo instead.
    css.textContent =
      '#board-hold-msg{display:none;position:fixed;bottom:4px;left:calc(50% - 130px);' +
      'transform:translateX(-50%);' +
      'width:max-content;max-width:94vw;z-index:10000;pointer-events:none;text-align:center;' +
      'background:#ffc400;color:#111;border:3px solid #111;border-radius:12px;padding:4px 24px;' +
      "font:900 clamp(22px,2vw,38px)/1.15 'Exo 2',sans-serif}" +
      // No side column to avoid on these: centre on the whole screen.
      'body:has(#game.enhanced-graphics.active) #board-hold-msg,' +
      'body:has(#sudden-death.active) #board-hold-msg{left:50%}' +
      'body:has(#bb-board) #board-hold-msg{top:18px;bottom:auto;left:18px;transform:none;' +
      'font-size:clamp(20px,1.7vw,32px);padding:8px 16px}' +
      'body:has(#game.active) #board-hold-msg.show,' +
      'body:has(#sudden-death.active) #board-hold-msg.show{display:block}';
    document.head.appendChild(css);
    el = document.createElement('div');
    el.id = 'board-hold-msg';
    el.textContent = 'Remove darts to continue';
    document.body.appendChild(el);
  }
  el.classList.toggle('show', show);
}

function initAutodarts(messageHandler) {
  _wsHandler = messageHandler;
  _connectWS();
}

function _connectWS() {
  const url = AUTODARTS_WS_PATHS[_wsIdx % AUTODARTS_WS_PATHS.length];
  try {
    _ws = new WebSocket(url);
    _ws.onopen  = () => { _wsOpen = true; updateWSUI(true); };
    // Flash the dot on every inbound message — a thrown dart visibly pulses
    // the indicator, so you can tell the board pipeline is live (not frozen).
    _ws.onmessage = e => { pulseWsDots(); try { if (_wsHandler) _wsHandler(JSON.parse(e.data)); } catch(ex) {} };
    _ws.onclose = () => { _wsIdx++; _boardReconnected = true; _wsOpen = false; _showBoardHold(false); updateWSUI(false); setTimeout(_connectWS, 3000); };
    _ws.onerror = () => {};
  } catch(e) { _wsIdx++; setTimeout(_connectWS, 3000); }
}

// Retrigger the .flash animation on all connection dots.
function pulseWsDots() {
  document.querySelectorAll('.ws-dot.on').forEach(d => {
    d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash');
  });
}

function updateWSUI(on) {
  document.querySelectorAll('.ws-dot').forEach(d => d.className = 'ws-dot' + (on ? ' on' : ''));
  const sl = document.getElementById('setup-ws-label');
  if (sl) sl.textContent = on ? 'Autodarts: Connected' : 'Autodarts: Not Connected';
  const gl = document.getElementById('game-ws-label');
  if (gl) gl.textContent = on ? 'Autodarts Live' : 'Reconnecting…';
}

function autodartsReset() {
  fetch('http://localhost:3180/api/reset', { method: 'POST' }).catch(() => {});
}

function autodartsCalibrate() {
  fetch('http://localhost:3180/api/config/calibration/auto', { method: 'POST' }).catch(() => {});
}
