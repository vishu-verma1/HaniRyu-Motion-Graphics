/* Shared helpers for every tool in /tools: library root, manifest, Chrome discovery, browser launch, CLI parsing. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));

/** Library-wide defaults from settings.json (fps, aspect, sound). CLI flags and a config file's own "fps"/"aspect" override them. */
export function loadSettings() {
  const defaults = { fps: 60, aspect: '16:9', sound: { enabled: true, volume: 0, music: '', musicVolume: -22, library: 'prefer' } };
  try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'settings.json'), 'utf8')); return { ...defaults, ...j, sound: { ...defaults.sound, ...(j.sound || {}) } }; } catch { return defaults; }
}

/** manifest.json is the single source of truth (manifest.js for the gallery is generated from it by make-manifest.mjs). */
export function loadManifest() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
}

/** Absolute file:// URL of a template's index.html, with an optional query string. */
export function templateUrl(m, query = '') {
  return pathToFileURL(path.join(ROOT, m.folder, m.id, 'index.html')).href + (query ? '?' + query : '');
}

/** Find a Chrome/Chromium binary. CHROME_PATH wins. Returns undefined if none is found. */
export function findChrome() {
  const home = process.env.HOME;
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ];
  const pw = home && path.join(home, '.cache/ms-playwright');
  if (pw && fs.existsSync(pw)) for (const f of fs.readdirSync(pw)) if (f.startsWith('chromium-')) candidates.push(path.join(pw, f, 'chrome-linux64/chrome'));
  return candidates.find((p) => p && fs.existsSync(p));
}

/** Safe areas (px) — keep text/key graphics inside. Vertical = YouTube Shorts / Reels / TikTok UI (title, buttons, caption) stays out of it. */
export const SAFE = { landscape: { x0: 96, x1: 1824, y0: 54, y1: 1026 }, portrait: { x0: 65, x1: 1015, y0: 250, y1: 1555 } };

/** Frame size for an aspect ratio string. */
export function sizeFor(aspect) {
  return aspect === '9:16' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
}

/** Launch headless Chrome via puppeteer-core (imported lazily so lib.mjs stays importable without it). */
export async function launchBrowser({ aspect = '16:9' } = {}) {
  const chrome = findChrome();
  if (!chrome) { console.error('No Chrome/Chromium found. Set CHROME_PATH.'); process.exit(1); }
  const { default: puppeteer } = await import('puppeteer-core');
  return puppeteer.launch({
    executablePath: chrome, headless: 'new',
    args: ['--no-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none', '--disable-gpu-vsync', '--force-color-profile=srgb'],
    defaultViewport: { ...sizeFor(aspect), deviceScaleFactor: 1 },
  });
}

/** Tiny argv reader: opt('name', default) → value | true (flag) | default. */
export function makeOpt(args) {
  return (k, d) => { const i = args.indexOf('--' + k); if (i < 0) return d; const v = args[i + 1]; return !v || v.startsWith('--') ? true : v; };
}

/** Read a theme by name from /themes (or a path to a .json file). */
export function loadTheme(nameOrPath) {
  const file = fs.existsSync(nameOrPath) ? nameOrPath : path.join(ROOT, 'themes', nameOrPath.replace(/\.json$/, '') + '.json');
  if (!fs.existsSync(file)) { console.error(`Unknown theme "${nameOrPath}". Available: ${listThemes().join(', ')}`); process.exit(1); }
  const t = JSON.parse(fs.readFileSync(file, 'utf8')); delete t.name; delete t.description; return t;
}
export function listThemes() {
  const d = path.join(ROOT, 'themes');
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, '')) : [];
}
