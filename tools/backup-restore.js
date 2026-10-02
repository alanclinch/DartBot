// Browser-local DartBot data only. Never export the Neon connection string.
const BACKUP_FORMAT = 'dartbot-browser-backup';
const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const DATA_KEY = /^dartbot_[a-z0-9_-]+$/i;

const backupSummary = document.getElementById('backup-summary');
const backupStatus = document.getElementById('backup-status');
const restorePreview = document.getElementById('restore-preview');
const restoreStatus = document.getElementById('restore-status');
const restoreButton = document.getElementById('restore-button');
let pendingBackup = null;

function setStatus(element, message, kind = '') {
  element.textContent = message;
  element.className = `status ${kind}`;
}

function readDartBotData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (DATA_KEY.test(key)) data[key] = localStorage.getItem(key);
  }
  return data;
}

function playerCount(data) {
  try {
    const players = JSON.parse(data.dartbot_players || '{}');
    return players && typeof players === 'object' && !Array.isArray(players)
      ? Object.keys(players).length : 0;
  } catch { return 0; }
}

function updateSummary() {
  try {
    const data = readDartBotData();
    const count = Object.keys(data).length;
    backupSummary.textContent = `${playerCount(data)} shared player record(s) and ${count} DartBot data item(s) found in this Edge profile.`;
  } catch {
    backupSummary.textContent = 'Saved browser data is unavailable here. Open this page from the DartBot website in your regular Edge profile.';
    document.getElementById('backup-button').disabled = true;
  }
}

function downloadFallback(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function saveBackup() {
  setStatus(backupStatus, '');
  try {
    const data = readDartBotData();
    if (!Object.keys(data).length) {
      setStatus(backupStatus, 'No DartBot data found in this profile. Switch to the old Edge profile first.', 'warning');
      return;
    }
    const backup = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      createdAt: new Date().toISOString(),
      site: location.origin,
      data
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const filename = `dartbot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: 'JSON backup', accept: { 'application/json': ['.json'] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
      } catch (error) {
        if (error.name === 'AbortError') return;
        throw error;
      }
    } else {
      downloadFallback(blob, filename);
    }
    setStatus(backupStatus, `Backup saved: ${filename}. Keep this file until the restore is checked.`, 'success');
  } catch (error) {
    setStatus(backupStatus, `Backup failed: ${error.message}`, 'error');
  }
}

function validateBackup(parsed) {
  if (!parsed || parsed.format !== BACKUP_FORMAT || parsed.version !== BACKUP_VERSION ||
      !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
    throw new Error('This is not a DartBot backup file made by this tool.');
  }
  const entries = Object.entries(parsed.data);
  if (!entries.length || entries.some(([key, value]) => !DATA_KEY.test(key) || typeof value !== 'string')) {
    throw new Error('The backup contains invalid or empty DartBot data.');
  }
  return parsed;
}

async function selectBackup(event) {
  pendingBackup = null;
  restoreButton.disabled = true;
  setStatus(restoreStatus, '');
  const file = event.target.files[0];
  if (!file) { restorePreview.textContent = 'No file selected.'; return; }
  try {
    if (file.size > MAX_BACKUP_BYTES) throw new Error('The file is too large for a DartBot backup.');
    pendingBackup = validateBackup(JSON.parse(await file.text()));
    const count = Object.keys(pendingBackup.data).length;
    const date = new Date(pendingBackup.createdAt);
    const when = Number.isNaN(date.getTime()) ? 'unknown date' : date.toLocaleString();
    const origin = pendingBackup.site || 'unknown site';
    const existing = readDartBotData();
    const overlaps = Object.keys(pendingBackup.data).filter(key => Object.hasOwn(existing, key)).length;
    restorePreview.textContent = `Backup from ${origin}, made ${when}. Contains ${playerCount(pendingBackup.data)} shared player record(s) and ${count} DartBot data item(s). ${overlaps} item(s) already exist here and would be replaced.`;
    restoreButton.disabled = false;
  } catch (error) {
    restorePreview.textContent = `Cannot use this file: ${error.message}`;
  }
}

function restoreBackup() {
  if (!pendingBackup) return;
  setStatus(restoreStatus, '');
  const entries = Object.entries(pendingBackup.data);
  const previous = new Map();
  try {
    for (const [key] of entries) previous.set(key, localStorage.getItem(key));
    const overlaps = [...previous.values()].filter(value => value !== null).length;
    if (overlaps && !confirm(`Restore will replace ${overlaps} existing DartBot data item(s) in this Edge profile. Continue?`)) return;
    for (const [key, value] of entries) localStorage.setItem(key, value);
    pendingBackup = null;
    restoreButton.disabled = true;
    setStatus(restoreStatus, `Restored ${entries.length} DartBot data item(s). Return to the DartBot menu and check your players and records.`, 'success');
    updateSummary();
  } catch (error) {
    for (const [key, value] of previous) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {}
    }
    setStatus(restoreStatus, `Restore failed and previous data was put back: ${error.message}`, 'error');
  }
}

document.getElementById('backup-button').addEventListener('click', saveBackup);
document.getElementById('backup-file').addEventListener('change', selectBackup);
restoreButton.addEventListener('click', restoreBackup);
updateSummary();
