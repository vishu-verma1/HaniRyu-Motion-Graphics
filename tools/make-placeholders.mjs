// Generates neutral placeholder artwork (no official anime art). Run: node tools/make-placeholders.mjs
import fs from 'node:fs'; import {fileURLToPath} from 'node:url';
const out = fileURLToPath(new URL('../assets/placeholders/', import.meta.url));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const label = (x, y, t, s = 20, anchor = 'middle') => `<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-weight="600" font-size="${s}" letter-spacing="${s * 0.28}" fill="#6f6c66" text-anchor="${anchor}">${t}</text>`;

function portrait(name, glow, variant) {
  const hair = {
    a: '<path d="M285 330 L300 250 L330 285 L360 225 L395 275 L440 222 L470 280 L505 250 L520 330 C500 300 300 300 285 330Z" fill="#26262a"/>',
    b: '<path d="M270 400 C255 250 330 215 400 215 C480 215 545 250 530 400 L560 640 C520 600 500 480 500 360 C440 340 360 340 300 360 C300 480 280 600 240 640Z" fill="#26262a"/>',
    c: '<path d="M270 410 C250 250 340 190 400 190 C460 190 550 250 530 410 C520 330 480 285 400 285 C320 285 280 330 270 410Z" fill="#242428"/>',
  }[variant];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232327"/><stop offset="1" stop-color="#0d0d0f"/></linearGradient>
<radialGradient id="r" cx=".5" cy=".38" r=".6"><stop offset="0" stop-color="${glow}" stop-opacity=".34"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
<rect width="800" height="1000" fill="url(#g)"/><rect width="800" height="1000" fill="url(#r)"/>
<path d="M110 1000 C120 770 250 705 400 705 C550 705 680 770 690 1000Z" fill="#1c1c20" stroke="#2c2c31" stroke-width="2"/>
<rect x="355" y="560" width="90" height="170" rx="30" fill="#1c1c20"/>
<ellipse cx="400" cy="400" rx="118" ry="145" fill="#1f1f23" stroke="#2c2c31" stroke-width="2"/>${hair}
<g stroke="#4a4843" stroke-width="3" fill="none"><path d="M40 90 V40 H90"/><path d="M710 40 H760 V90"/><path d="M40 910 V960 H90"/><path d="M710 960 H760 V910"/></g>
${label(400, 930, name)}${label(400, 968, 'REPLACE WITH YOUR IMAGE', 14)}</svg>`;
}
fs.writeFileSync(out + 'portrait.svg', portrait('CHARACTER IMAGE', '#c8232c', 'a'));
fs.writeFileSync(out + 'portrait-b.svg', portrait('CHARACTER IMAGE', '#b89b5e', 'b'));
fs.writeFileSync(out + 'portrait-c.svg', portrait('CHARACTER IMAGE', '#8d8a84', 'c'));

function mountains(w, h, base, n, amp, fill, op) {
  let d = `M0 ${h}`; const step = w / n; let y = base;
  for (let i = 0; i <= n; i++) { y = base - rnd() * amp; d += ` L${(i * step).toFixed(0)} ${y.toFixed(0)}`; }
  return `<path d="${d} L${w} ${h}Z" fill="${fill}" opacity="${op}"/>`;
}
function scene(w, h, name, o = {}) {
  seed = o.seed || 11; const stars = Array.from({ length: 60 }, () => `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h * 0.5).toFixed(0)}" r="${(rnd() * 1.6 + 0.4).toFixed(1)}" fill="#efe9df" opacity="${(rnd() * 0.5 + 0.1).toFixed(2)}"/>`).join('');
  const tower = (x, th, tw) => `<g fill="#0a0a0b"><rect x="${x}" y="${h * 0.62 - th}" width="${tw}" height="${th + 200}"/><path d="M${x - 10} ${h * 0.62 - th} L${x + tw / 2} ${h * 0.62 - th - tw * 0.9} L${x + tw + 10} ${h * 0.62 - th}Z"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0c0f"/><stop offset=".62" stop-color="${o.horizon || '#26191b'}"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
<radialGradient id="m"><stop offset="0" stop-color="#efe9df" stop-opacity=".95"/><stop offset=".5" stop-color="#efe9df" stop-opacity=".12"/><stop offset="1" stop-color="#efe9df" stop-opacity="0"/></radialGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0b0c" stop-opacity="0"/><stop offset="1" stop-color="#0b0b0c" stop-opacity=".9"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#s)"/>${stars}
<circle cx="${w * 0.72}" cy="${h * 0.3}" r="${h * 0.2}" fill="url(#m)"/><circle cx="${w * 0.72}" cy="${h * 0.3}" r="${h * 0.045}" fill="#e7dfd0"/>
${mountains(w, h, h * 0.66, 14, h * 0.2, '#16161a', 1)}${mountains(w, h, h * 0.76, 18, h * 0.16, '#101012', 1)}
${o.towers ? tower(w * 0.12, h * 0.22, w * 0.04) + tower(w * 0.2, h * 0.12, w * 0.03) + tower(w * 0.82, h * 0.18, w * 0.035) : ''}
${mountains(w, h, h * 0.88, 22, h * 0.1, '#0a0a0b', 1)}
<rect y="${h * 0.5}" width="${w}" height="${h * 0.5}" fill="url(#f)"/>
${label(w / 2, h - 34, name, Math.round(h / 45))}</svg>`;
}
fs.writeFileSync(out + 'scene.svg', scene(1600, 900, 'SCENE / FOOTAGE PLACEHOLDER 16:9', { seed: 21 }));
fs.writeFileSync(out + 'scene-b.svg', scene(1600, 900, 'SCENE / FOOTAGE PLACEHOLDER 16:9', { seed: 5, towers: true, horizon: '#2a1e1a' }));
fs.writeFileSync(out + 'landscape.svg', scene(1920, 1080, 'BACKGROUND IMAGE / FOOTAGE PLACEHOLDER', { seed: 3, towers: true, horizon: '#2b1a1c' }));

seed = 41;
let bl = ''; let x = 0;
while (x < 1920) { const bw = 70 + rnd() * 120, bh = 160 + rnd() * 520; bl += `<rect x="${x.toFixed(0)}" y="${(900 - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" fill="#0b0b0d"/>`;
  for (let wy = 900 - bh + 18; wy < 880; wy += 26) for (let wx = x + 10; wx < x + bw - 12; wx += 18) if (rnd() > 0.82) bl += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="9" fill="${rnd() > 0.7 ? '#b89b5e' : '#6f6a5e'}" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`; x += bw + 4; }
fs.writeFileSync(out + 'city.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0c0f"/><stop offset=".8" stop-color="#2a1a1c"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#s)"/>${bl}<rect y="900" width="1920" height="180" fill="#0a0a0b"/>${label(960, 1040, 'BACKGROUND IMAGE / FOOTAGE PLACEHOLDER', 24)}</svg>`);

fs.writeFileSync(out + 'thumb.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#202024"/><stop offset="1" stop-color="#0e0e10"/></linearGradient></defs><rect width="1280" height="720" fill="url(#g)"/><circle cx="640" cy="340" r="78" fill="none" stroke="#efe9df" stroke-width="3" opacity=".7"/><path d="M618 300 L682 340 L618 380Z" fill="#efe9df" opacity=".8"/>${label(640, 520, 'RELATED VIDEO THUMBNAIL', 26)}</svg>`);
console.log('placeholders written');
