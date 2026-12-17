// Genera las imágenes de producto de la Bahía SSD (PNG 1200x800) con Chrome/Edge headless.
// Uso: CHROME="/ruta/chrome" node scripts/generar-imagenes-ssd.mjs
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const chrome = process.env.CHROME;
if (!chrome) { console.error("Define CHROME con la ruta de Chrome o Edge."); process.exit(1); }
const models = JSON.parse(readFileSync("wp-content/plugins/gamesog-core/data/ssd-models.json", "utf8"));
const out = resolve("wp-content/themes/gamesog/assets/images/ssd");
mkdirSync(out, { recursive: true });
const cap = gb => (gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`);
const tmp = mkdtempSync(join(tmpdir(), "gamesog-ssd-"));

for (const m of models) {
  const c = m.color, label = cap(m.gb);
  const pins = Array.from({ length: 7 }, (_, i) => `<rect x="${118 + i * 9}" y="106" width="5" height="12" fill="#d4a94a"/>`).join("");
  const cardPins = Array.from({ length: 12 }, (_, i) => `<rect x="${24 + i * 6}" y="125" width="3.5" height="14" fill="#d4a94a"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="1200" height="800">
<defs><radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#2a2822"/><stop offset="1" stop-color="#14130f"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a525e"/><stop offset=".5" stop-color="#2a313b"/><stop offset="1" stop-color="#1b2027"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-opacity=".55"/></filter></defs>
<rect width="600" height="400" fill="url(#bg)"/>
<ellipse cx="300" cy="340" rx="230" ry="22" fill="#000" opacity=".4"/>
<g transform="translate(40 80) scale(2.1) rotate(-4 100 65)" filter="url(#sh)">
<rect x="6" y="6" width="188" height="118" rx="8" fill="url(#metal)" stroke="#5b6572" stroke-width="2"/>
<rect x="14" y="14" width="172" height="86" rx="4" fill="#161a1f"/><rect x="14" y="14" width="6" height="86" fill="${c}"/>
<text x="30" y="40" font-size="13" font-weight="700" fill="#e8ecf1" font-family="Segoe UI,Arial,sans-serif">${m.marca.toUpperCase()}</text>
<text x="30" y="60" font-size="11" fill="#9aa4b2" font-family="Segoe UI,Arial,sans-serif">${m.nombre} · SATA III 2,5"</text>
<text x="30" y="88" font-size="24" font-weight="700" fill="${c}" font-family="Consolas,monospace">${label}</text>${pins}</g>
<g transform="translate(395 105) scale(1.35) rotate(7 60 75)" filter="url(#sh)">
<path d="M10 8h100v112l-12 22H22l-12-22z" fill="#1c2128" stroke="${c}" stroke-width="3"/>
<rect x="20" y="18" width="80" height="62" rx="4" fill="#0b0d10" stroke="${c}" stroke-opacity=".6"/>
<path d="M28 70l22-30 14 18 12-12 16 24z" fill="${c}" opacity=".85"/><circle cx="82" cy="34" r="7" fill="#ff8f52"/>
<text x="60" y="97" text-anchor="middle" font-size="9" font-weight="700" fill="#e8ecf1" font-family="Consolas,monospace">${m.nombre.toUpperCase()}</text>
<text x="60" y="111" text-anchor="middle" font-size="12" font-weight="700" fill="${c}" font-family="Consolas,monospace">${label}</text>${cardPins}</g>
<text x="300" y="385" text-anchor="middle" font-size="11" fill="#8a8678" font-family="Segoe UI,Arial,sans-serif">Maqueta académica · soporte de coleccionista vacío</text></svg>`;
  writeFileSync(join(out, `${m.slug}.svg`), svg + "\n");
  const html = join(tmp, `${m.slug}.html`);
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#14130f}svg{display:block}</style>${svg}`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--screenshot=${join(out, m.slug + ".png")}`, "--window-size=1200,800", "file:///" + html.replace(/\\/g, "/")], { stdio: "ignore" });
  console.log("ok", m.slug);
}
