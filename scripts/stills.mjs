// node scripts/stills.mjs <slug> <outdir> <frame,frame,...> [--bare: tanpa grafik dan kapsyen]  — bundle sekali, render still serentak
import {bundle} from '@remotion/bundler'; import {selectComposition, renderStill, openBrowser} from '@remotion/renderer';
const [slug, out, list] = process.argv.slice(2), exe = process.env.CHROME ?? '/opt/pw-browsers/chromium';
const serveUrl = await bundle({entryPoint: 'src/index.tsx'}); const inputProps = {guides: true, bare: process.argv.includes('--bare')};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable: exe, chromeMode: 'chrome-for-testing'});
const composition = await selectComposition({serveUrl, id: slug, inputProps, puppeteerInstance});
const q = list.split(',').map(Number);
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const f = q.shift(); await renderStill({composition, serveUrl, inputProps, frame: f, scale: 0.4, output: `${out}/${String(f).padStart(5, '0')}.png`, puppeteerInstance}); } }));
await puppeteerInstance.close({silent: true}); process.exit(0);
