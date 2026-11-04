const BUBBLE_W = 460;
const BUBBLE_H = 88;
const DEFAULT_EVERY = 300;
const DEFAULT_SHOW = 4;
const DEFAULT_COLOR = '#1c1c1e';

let task = '';
let everySec = DEFAULT_EVERY;
let showSec = DEFAULT_SHOW;
let bgColor = DEFAULT_COLOR;
let menubarOnly = false;
let timer = null;
let bubbleReady = false;
let bubbleGen = 0;

function clampEvery(value) {
  const n = Math.round(Number(value) / 30) * 30;
  if (!Number.isFinite(n)) return DEFAULT_EVERY;
  return Math.min(600, Math.max(30, n));
}

function clampShow(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_SHOW;
  return Math.min(30, Math.max(2, n));
}

function clampColor(value) {
  const s = String(value ?? '').trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(s) ? s : DEFAULT_COLOR;
}

function refreshTray(app) {
  const tip = task ? `Pracujesz nad: ${task}` : 'ADHD-Reminder';
  app.tray.set({
    icon: 'sf:scope',
    tooltip: tip.length > 180 ? `${tip.slice(0, 177)}…` : tip,
    primaryAction: true,
    menu: [
      { id: 'show', label: 'Ustaw zadanie' },
      { separator: true },
      { id: 'quit', label: 'Zakończ' },
    ],
  });
}

function ensureBubble(app) {
  if (bubbleReady) return;
  app.openWindow('bubble', {
    page: 'bubble.html',
    title: 'ADHD-Reminder',
    size: `${BUBBLE_W}x${BUBBLE_H}`,
    x: 0,
    y: -20000,
    chrome: {
      frame: false,
      windowControls: false,
      menu: false,
    },
  });
  const bubble = app.window('bubble');
  bubble.setResizable(false);
  bubble.setLevel('floating');
  bubble.setAllSpaces(true);
  bubble.setClickThrough(false);
  bubble.hide({ app: false });
  bubbleReady = true;
}

async function targetScreen(app) {
  const screens = await app.screens();
  try {
    const { x, y } = await app.mousePosition();
    const hit = screens.find((s) => x >= s.x && y >= s.y && x < s.x + s.width && y < s.y + s.height);
    if (hit) return hit;
  } catch {}
  return screens.find((s) => s.primary) || screens[0];
}

async function showBubble(app) {
  if (!task) return;
  ensureBubble(app);
  const screen = await targetScreen(app);
  if (!screen) return;
  const x = Math.round(screen.x + (screen.width - BUBBLE_W) / 2);
  const y = Math.round(screen.visible.y);
  const bubble = app.window('bubble');
  const gen = ++bubbleGen;
  bubble.push('toast', { task, color: bgColor });
  bubble.setPosition(x, y);
  bubble.show({ activate: false });
  const visibleFor = showSec * 1000;
  setTimeout(() => {
    if (gen !== bubbleGen) return;
    bubble.hide({ app: false });
  }, visibleFor);
}

function startTimer(app) {
  stopTimer();
  if (!task) return;
  timer = setInterval(() => { showBubble(app); }, everySec * 1000);
}

function stopTimer() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

export async function init(app) {
  task = String((await app.store.get('task')) ?? '').trim();
  everySec = clampEvery((await app.store.get('every')) ?? DEFAULT_EVERY);
  showSec = clampShow((await app.store.get('show')) ?? DEFAULT_SHOW);
  bgColor = clampColor((await app.store.get('color')) ?? DEFAULT_COLOR);
  menubarOnly = (await app.store.get('menubarOnly')) === true;
  if (menubarOnly) app.presence('menubar');
  refreshTray(app);
  app.setHideOnClose(true);
  app.setResizable(false);
  ensureBubble(app);
  if (task) startTimer(app);
  watchDock(app);
}

// tinyjs 0.42 nie pokazuje okna po kliknięciu w Dock, gdy close je tylko chowa.
// Schowanie oddaje fokus poprzedniej aplikacji; kolejne wejście na wierzch
// (Dock, Cmd-Tab) otwiera konfigurację.
function watchDock(app) {
  let reopenArmed = false;
  let holdUntil = 0;
  setInterval(async () => {
    if (menubarOnly || Date.now() < holdUntil) return;
    let state, front;
    try {
      state = await app.window('main').getState();
      front = await app.frontmostApp();
    } catch { return; }
    const ours = front?.bundleId === 'pl.mrugalski.adhdreminder' || front?.name === 'ADHD-Reminder';
    if (state?.visible) { reopenArmed = false; return; }
    if (!ours) { reopenArmed = true; return; }
    holdUntil = Date.now() + 700;
    if (!reopenArmed) return app.hide();
    bubbleGen++;
    app.window('bubble').hide({ app: false });
    app.window('main').show();
  }, 250);
}

export function onWindowClosed(id) {
  if (id === 'bubble') bubbleReady = false;
}

export async function onTray(id, app) {
  if (id === 'quit') return app.quit();
  if (id != null && id !== 'show') return;
  const state = await app.window('main').getState();
  if (id == null && state?.visible) app.window('main').hide({ app: false });
  else app.window('main').show();
}

export const api = {
  getTask: () => task,
  getSettings: () => ({ task, every: everySec, show: showSec, color: bgColor, menubarOnly }),
  openConfig: (_p, app) => {
    bubbleGen++;
    app.window('bubble').hide({ app: false });
    app.window('main').show();
  },
  setMenubarOnly: async ({ on }, app) => {
    menubarOnly = !!on;
    await app.store.set('menubarOnly', menubarOnly);
    app.presence(menubarOnly ? 'menubar' : 'normal');
    return menubarOnly;
  },
  setWork: async ({ text, every, show, color }, app) => {
    task = String(text ?? '').trim();
    everySec = clampEvery(every);
    showSec = clampShow(show);
    bgColor = clampColor(color);
    await app.store.set('task', task);
    await app.store.set('every', everySec);
    await app.store.set('show', showSec);
    await app.store.set('color', bgColor);
    refreshTray(app);
    startTimer(app);
    if (task) setTimeout(() => { showBubble(app); }, 900);
    return { task, every: everySec, show: showSec, color: bgColor };
  },
};
