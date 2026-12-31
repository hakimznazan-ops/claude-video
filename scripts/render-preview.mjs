// Preview 720p saja; bukan final.
import {bundle} from '@remotion/bundler'; import {selectComposition, renderMedia} from '@remotion/renderer';
const browserExecutable = process.env.CHROME ?? '/opt/pw-browsers/chromium', chromeMode = 'chrome-for-testing';
const serveUrl = await bundle({entryPoint: 'src/index.tsx'});
const composition = await selectComposition({serveUrl, id: 'Main', browserExecutable, chromeMode});
let last = 0;
await renderMedia({composition, serveUrl, browserExecutable, chromeMode, codec: 'h264', scale: 2 / 3, crf: 24, concurrency: 4, imageFormat: 'jpeg', jpegQuality: 85, outputLocation: 'out/preview.mp4',
  onProgress: ({progress}) => { if (progress - last >= 0.1) { last = progress; console.log(Math.round(progress * 100) + '%'); } }});
process.exit(0);
