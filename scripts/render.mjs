// node scripts/render.mjs [--final]  (tanpa --final: preview 720p)
import {bundle} from '@remotion/bundler'; import {selectComposition, renderMedia} from '@remotion/renderer';
const browserExecutable = process.env.CHROME ?? '/opt/pw-browsers/chromium', chromeMode = 'chrome-for-testing';
const serveUrl = await bundle({entryPoint: 'src/index.tsx'});
const composition = await selectComposition({serveUrl, id: 'Main', browserExecutable, chromeMode});
const final = process.argv.includes('--final');
let last = 0;
await renderMedia({composition, serveUrl, browserExecutable, chromeMode, codec: 'h264', scale: final ? 1 : 2 / 3, crf: final ? 17 : 24, concurrency: 4, imageFormat: 'jpeg', jpegQuality: final ? 95 : 85, audioBitrate: '256k', outputLocation: final ? 'out/final.mp4' : 'out/preview.mp4',
  onProgress: ({progress}) => { if (progress - last >= 0.1) { last = progress; console.log(Math.round(progress * 100) + '%'); } }});
process.exit(0);
