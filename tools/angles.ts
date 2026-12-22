/** Pictures of positions from several sides, tiled into one sheet each. Usage: angles.ts [url] [ids] */
import { mkdirSync } from 'node:fs'; import { chromium } from 'playwright-core';
const [url = 'http://localhost:5191/', ids = 'closed,side,mount'] = process.argv.slice(2); mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try { const p = await b.newPage({ viewport: { width: 720, height: 480 } }); p.on('pageerror', (e) => console.log('PAGE', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 300)); }); await p.goto(url); await p.waitForFunction(() => (window as any).ready, null, { timeout: 60000 });
  for (const id of ids.split(',')) { const d = await p.evaluate((id) => { const o = document.createElement('canvas'); o.width = 1440; o.height = 960; const x = o.getContext('2d')!; [[1.45, 0.25], [2.6, 0.3], [-1.2, 0.35], [0.5, 1.15]].forEach(([a, e], i) => { (window as any).show(id, a, e); x.drawImage(document.querySelector('canvas')!, (i % 2) * 720, (i >> 1) * 480); }); return o.toDataURL('image/jpeg', 0.85); }, id); (await import('node:fs')).writeFileSync(`shots/${id}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
} finally { await b.close(); }
