// node scripts/render.mjs <slug> [--final|--hd]  (lalai: preview 720p; --hd: preview 1080p)
import {bundle} from '@remotion/bundler'; import {selectComposition, renderMedia} from '@remotion/renderer';
const browserExecutable = process.env.CHROME ?? '/opt/pw-browsers/chromium', chromeMode = 'chrome-for-testing';
if (!process.argv[2]) throw new Error('Guna: node scripts/render.mjs <slug> [--final]');
const slug = process.argv[2];
const serveUrl = await bundle({entryPoint: 'src/index.tsx'});
const composition = await selectComposition({serveUrl, id: slug, browserExecutable, chromeMode});
const final = process.argv.includes('--final'), hd = final || process.argv.includes('--hd');
let last = 0;
await renderMedia({composition, serveUrl, browserExecutable, chromeMode, codec: 'h264', scale: hd ? 1 : 2 / 3, crf: hd ? 17 : 24, concurrency: 4, imageFormat: 'jpeg', jpegQuality: hd ? 95 : 85, audioBitrate: '256k', outputLocation: final ? `out/${slug}-final.mp4` : `out/${slug}-preview.mp4`,
  onProgress: ({progress}) => { if (progress - last >= 0.1) { last = progress; console.log(Math.round(progress * 100) + '%'); } }});
process.exit(0);
