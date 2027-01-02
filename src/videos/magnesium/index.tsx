import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Beat, Sfx, VideoDef, abs, ease, font, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
// Warna diambil dari label botol.
const P = {ink: '#0F3326', green: '#1F6B45', lime: '#7AC143', blue: '#1E9BD7', pink: '#C23B82', soft: '#EAF4EC', grey: '#5B6F66'};
const shade = '0 16px 36px rgba(5,25,18,.42)';
const rise = (k: number): React.CSSProperties => ({opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 24}px)`});

/** Panel infografik putih dengan tajuk kecil. */
const Panel: React.FC<{at: number; x?: number; y: number; w: number; title?: string; accent?: string; children: React.ReactNode}> = ({at, x, y, w, title, accent = P.green, children}) => {
  const p = usePop(at);
  return <div style={abs(x ?? 500 - w / 2, y, {width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '22px 28px', boxShadow: shade, color: P.ink, transform: `translateY(${(1 - p) * 90}px) scale(${0.88 + 0.12 * p})`, opacity: Math.min(1, p * 1.8)})}>
    {title && <div style={{...font(32, 95, 750), color: accent, marginBottom: 16}}>{title}</div>}{children}</div>;
};

/** Gambar rujukan berbingkai putih, muncul dalam footage yang sama. */
const Photo: React.FC<{at: number; src: string; label: string; rot?: number; children?: React.ReactNode}> = ({at, src, label, rot = -2, children}) => {
  const f = useCurrentFrame(), p = usePop(at, 12, 190);
  return <div style={abs(215, 880, {width: 570, boxSizing: 'border-box', background: '#fff', borderRadius: 20, padding: 14, boxShadow: shade, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 120}px) scale(${0.7 + 0.3 * p}) rotate(${rot * p + (1 - p) * 8}deg)`})}>
    <div style={{height: 330, borderRadius: 10, overflow: 'hidden'}}>
      <Img src={staticFile(`media/magnesium/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + Math.max(0, f - at) * 0.0012})`}} /></div>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 56, paddingTop: 8, ...font(44, 95, 850), color: P.ink}}>{label}</div>
    {children}</div>;
};

const Cap: React.FC<{w: number}> = ({w}) => <svg width={w} height={w / 2} viewBox="0 0 120 60"><rect x={4} y={6} width={112} height={48} rx={24} fill="#fff" stroke={P.ink} strokeWidth={6} /><path d="M60 6 H92 A24 24 0 0 1 92 54 H60 Z" fill={P.blue} stroke={P.ink} strokeWidth={6} /></svg>;
const Moon: React.FC<{w: number; c?: string}> = ({w, c = P.blue}) => <svg width={w} height={w} viewBox="0 0 100 100"><path d="M62 10 A42 42 0 1 0 90 66 A34 34 0 0 1 62 10 Z" fill={c} /></svg>;
const Brain: React.FC<{w: number; c: string}> = ({w, c}) => <svg width={w} height={w} viewBox="0 0 100 100"><path d="M48 16 C38 6 22 14 24 28 C10 32 8 50 18 58 C12 74 28 86 38 80 C42 90 48 86 48 80 Z M52 16 C62 6 78 14 76 28 C90 32 92 50 82 58 C88 74 72 86 62 80 C58 90 52 86 52 80 Z" fill={c} /><path d="M36 34 C42 36 42 46 34 48 M64 34 C58 36 58 46 66 48 M30 64 C36 60 42 64 40 70 M70 64 C64 60 58 64 60 70" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /></svg>;
const Body: React.FC<{w: number; c: string}> = ({w, c}) => <svg width={w} height={w} viewBox="0 0 100 100"><circle cx={50} cy={24} r={16} fill={c} /><path d="M18 90 V70 A24 24 0 0 1 42 46 H58 A24 24 0 0 1 82 70 V90 Z" fill={c} /></svg>;
const Tick: React.FC<{k: number; w?: number}> = ({k, w = 64}) => <svg width={w} height={w} viewBox="0 0 64 64" style={{transform: `scale(${0.4 + 0.6 * k})`}}><circle cx={32} cy={32} r={30} fill={P.lime} /><path d="M18 33 L28 43 L46 23" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - k)} /></svg>;

/** Gelombang: amp 1 = aktif/tegang, 0 = tenang. */
const Wave: React.FC<{w: number; h: number; amp: number; c: string}> = ({w, h, amp, c}) => {
  const f = useCurrentFrame();
  const pts = Array.from({length: 81}, (_, i) => {
    const x = i / 80, busy = Math.sin(i * 1.15 + f * 0.7) * 0.6 + Math.sin(i * 2.1 - f * 0.9) * 0.4, calm = Math.sin(i * 0.16 + f * 0.1) * 0.3;
    return `${(x * w).toFixed(1)},${(h / 2 + (busy * amp + calm * (1 - amp)) * h * 0.44).toFixed(1)}`;
  });
  return <svg width={w} height={h}><polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" /></svg>;
};

const HookPhoto: React.FC = () => <Beat from={2} to={T(15.3)}><Photo at={2} src="tidur" label="Susah nak tidur malam?" /></Beat>;

/** Bukan badan, tapi otak. */
const Cause: React.FC = () => {
  const f = useCurrentFrame(), a = T(15.3), no = T(15.62), b = T(16.94), c = T(19.72);
  const strike = ease(f, no, no + 10), on = ease(f, b, b + 10), end = ease(f, c, c + 10);
  return <Beat from={a} to={T(20.42)}><Panel at={a} y={930} w={700} title="Punca susah lena" accent={P.pink}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 90, opacity: 1 - 0.45 * strike}}>
      <Body w={76} c={P.grey} /><span style={{...font(50, 95, 800), position: 'relative'}}>Badan<i style={{position: 'absolute', left: -6, top: 22, height: 7, borderRadius: 4, width: `${strike * 112}%`, background: P.pink}} /></span></div>
    <div style={{height: 3, background: P.soft, margin: '12px 0'}} />
    <div style={{position: 'absolute', left: 52, bottom: 40, ...font(56, 100, 850), color: P.pink, opacity: 1 - on, transform: `scale(${1 + 0.12 * Math.sin(f / 3)})`}}>?</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 90, ...rise(on), position: 'relative'}}>
      <Brain w={82} c={P.pink} /><span style={font(50, 95, 850)}>Otak</span>
      <div style={{position: 'relative', width: 380, height: 90}}><div style={{position: 'absolute', opacity: 1 - end}}><Wave w={380} h={90} amp={1} c={P.pink} /></div>
        <div style={{position: 'absolute', top: 18, left: 20, ...font(38, 92, 800), background: P.pink, color: '#fff', borderRadius: 30, padding: '10px 22px', opacity: end, transform: `scale(${0.8 + 0.2 * end})`}}>belum nak rehat</div></div></div>
  </Panel></Beat>;
};

/** Jubin unsur di sebelah botol. */
const Element: React.FC = () => {
  const f = useCurrentFrame(), a = T(1.6), b = T(4.26), p = usePop(a, 12), k = ease(f, b, b + 10);
  return <Beat from={a} to={T(5.62)}>
    <div style={abs(655, 900, {width: 270, height: 270, boxSizing: 'border-box', borderRadius: 26, background: P.green, border: '8px solid #fff', color: '#fff', padding: '16px 22px', boxShadow: shade, opacity: Math.min(1, p * 2), transform: `perspective(900px) rotateY(${(1 - p) * 100}deg)`})}>
      <div style={font(34, 95, 700)}>12</div><div style={{...font(128, 100, 850), margin: '4px 0 8px'}}>Mg</div><div style={font(36, 95, 700)}>Magnesium</div></div>
    <div style={abs(655, 1190, {width: 270, boxSizing: 'border-box', textAlign: 'center', background: '#fff', color: P.green, borderRadius: 18, padding: '16px 0 14px', boxShadow: shade, ...font(34, 90, 800), ...rise(k)})}>Mineral penting</div>
  </Beat>;
};

/** Meter kortisol turun. */
const Cortisol: React.FC = () => {
  const f = useCurrentFrame(), a = T(8.68), d = T(9.82), v = ease(f, d, d + 16, 62, -48) + Math.sin(f / 3) * 2;
  return <Beat from={a} to={T(10.54)}><Panel at={a} y={930} w={620}>
    <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
      <svg width={260} height={150} viewBox="0 0 260 150"><path d="M25 130 A105 105 0 0 1 78 39" stroke={P.lime} strokeWidth={28} fill="none" /><path d="M84 36 A105 105 0 0 1 176 36" stroke="#F4C534" strokeWidth={28} fill="none" /><path d="M182 39 A105 105 0 0 1 235 130" stroke={P.pink} strokeWidth={28} fill="none" />
        <g transform={`rotate(${v} 130 130)`}><path d="M122 130 L130 44 L138 130 Z" fill={P.ink} /></g><circle cx={130} cy={130} r={15} fill={P.ink} /></svg>
      <div><div style={{...font(34, 95, 700), color: P.grey, marginBottom: 12}}>Bantu kawal</div><div style={font(58, 92, 850)}>Kortisol</div><div style={{...font(30, 92, 650), color: P.grey, marginTop: 12}}>hormon stres</div></div></div>
  </Panel></Beat>;
};

/** Otot tegang jadi kendur. */
const Muscle: React.FC = () => {
  const f = useCurrentFrame(), a = T(27.2), m = T(28.84), k = ease(f, m, m + 20);
  return <Beat from={a} to={T(30.5)}><Panel at={a} y={930} w={720} title="Magnesium Bisglycinate">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
      <Wave w={250} h={130} amp={1 - k} c={k > 0.5 ? P.lime : P.pink} />
      <div style={{position: 'relative', width: 385, height: 90}}><div style={{position: 'absolute', opacity: 1 - k, ...font(50, 92, 850), top: 20}}>Otot tegang</div>
        <div style={{position: 'absolute', ...rise(k)}}><div style={font(50, 90, 850)}>Muscle relaxant</div><div style={{...font(34, 92, 650), color: P.grey, marginTop: 12}}>bantu otot relaks</div></div></div></div>
  </Panel></Beat>;
};

const Pains: React.FC = () => {
  const t = T(36.54), k = usePop(t);
  return <>
    <Beat from={T(30.5)} to={T(32.9)}><Photo at={T(30.5)} src="otot" label="Kejang otot" rot={2} /></Beat>
    <Beat from={T(32.76)} to={T(38.68)}><Photo at={T(32.76)} src="migraine" label="Migraine">
      {useCurrentFrame() >= t && <div style={{position: 'absolute', right: -70, top: 282, ...font(38, 92, 800), background: P.pink, color: '#fff', border: '6px solid #fff', borderRadius: 40, padding: '14px 24px', boxShadow: shade, transform: `scale(${k}) rotate(3deg)`}}>Tension headache</div>}</Photo></Beat>
    <Beat from={T(41.38)} to={T(44.12)}><Photo at={T(41.38)} src="period" label="Period cramp" rot={2} /></Beat></>;
};

/** Otak aktif jadi tenang. */
const Calm: React.FC = () => {
  const f = useCurrentFrame(), a = T(47.9), r = T(50.86), k = ease(f, r, r + 36), c = k > 0.5 ? P.blue : P.pink;
  return <Beat from={a} to={T(53.62)}><Panel at={a} y={1050} w={720} title="Bantu otak bersedia untuk lena" accent={P.blue}>
    <div style={{display: 'flex', alignItems: 'center', gap: 24}}><Brain w={130} c={c} /><Wave w={330} h={130} amp={1 - k} c={c} />
      <span style={{...font(46, 92, 850), color: c}}>{k > 0.5 ? 'Relax' : 'Aktif'}</span></div>
  </Panel></Beat>;
};

/** Cincin tidur 6 hingga 8 jam. */
const Sleep: React.FC = () => {
  const f = useCurrentFrame(), a = T(54.6), h = T(57.22), k = ease(f, a, a + 20) * 0.5 + ease(f, h, h + 18) * 0.5, n = ease(f, h, h + 8);
  const L = 2 * Math.PI * 88;
  return <Beat from={a} to={T(58.12)}><Panel at={a} y={955} w={640}>
    <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
      <div style={{position: 'relative', width: 210, height: 210}}><svg width={210} height={210} style={{transform: 'rotate(-90deg)'}}><circle cx={105} cy={105} r={88} stroke={P.soft} strokeWidth={24} fill="none" /><circle cx={105} cy={105} r={88} stroke={P.blue} strokeWidth={24} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} /></svg>
        <div style={{position: 'absolute', left: 58, top: 56}}><Moon w={96} /></div></div>
      <div><div style={{...font(38, 92, 700), color: P.grey}}>Tidur berkualiti</div><div style={{...font(74, 90, 850), marginTop: 16, ...rise(n)}}>6–8 jam</div></div></div>
  </Panel></Beat>;
};

const B6: React.FC = () => {
  const f = useCurrentFrame(), a = T(58.82), e = T(59.8), g = T(61.76), p = usePop(a, 11);
  const Row = ({at, t, c, d}: {at: number; t: string; c: string; d: string}) => <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 84, ...rise(ease(f, at, at + 9))}}>
    <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={32} fill={c} /><path d={d} fill={t[0] === 'S' ? '#fff' : 'none'} stroke="#fff" strokeWidth={t[0] === 'S' ? 0 : 6} strokeLinecap="round" /></svg><span style={font(46, 92, 800)}>{t}</span></div>;
  return <Beat from={a} to={T(63.4)}><Panel at={a} y={960} w={700}>
    <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
      <svg width={180} height={200} viewBox="0 0 180 200" style={{transform: `rotate(${(1 - p) * -60}deg)`}}><path d="M90 6 L172 53 V147 L90 194 L8 147 V53 Z" fill={P.pink} /><text x={90} y={126} textAnchor="middle" fill="#fff" style={font(78, 100, 850)}>B6</text></svg>
      <div><Row at={e} t="Kawal emosi" c={P.blue} d="M20 24 V26 M44 24 V26 M18 38 Q32 52 46 38" /><div style={{height: 3, background: P.soft, margin: '8px 0'}} /><Row at={g} t="Support tenaga" c={P.lime} d="M36 8 L16 36 H30 L26 56 L48 27 H34 Z" /></div></div>
  </Panel></Beat>;
};

/** Garis masa cara ambil. */
const HowTo: React.FC = () => {
  const f = useCurrentFrame(), a = T(68.92), s = [T(69.44), T(71.3), T(73.06)];
  const line = ease(f, s[1] - 4, s[1] + 12) * 0.5 + ease(f, s[2] - 4, s[2] + 8) * 0.5;
  const Step = ({i, el, t, u}: {i: number; el: React.ReactNode; t: string; u: string}) => <div style={{width: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', ...rise(ease(f, s[i], s[i] + 9))}}>
    <div style={{width: 104, height: 104, borderRadius: 52, background: P.soft, border: `6px solid ${P.lime}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{el}</div>
    <div style={{...font(38, 88, 850), marginTop: 12}}>{t}</div><div style={{...font(30, 90, 650), color: P.grey, marginTop: 8}}>{u}</div></div>;
  return <Beat from={a} to={T(73.56)}><Panel at={a} y={985} w={800} title="Cara ambil">
    <div style={{position: 'relative', display: 'flex', justifyContent: 'space-between'}}>
      <div style={{position: 'absolute', left: 115, top: 48, width: 514 * line, height: 8, background: P.lime, borderRadius: 4}} />
      <Step i={0} el={<Cap w={70} />} t="1 biji" u="setiap malam" />
      <Step i={1} el={<svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={27} fill="#fff" stroke={P.ink} strokeWidth={6} /><path d="M32 16 V32 L43 39" stroke={P.ink} strokeWidth={6} fill="none" strokeLinecap="round" /></svg>} t="30 min – 1 jam" u="sebelum tidur" />
      <Step i={2} el={<Moon w={60} />} t="Tidur" u="rehat cukup" /></div>
    <div style={{...font(27, 92, 600), color: P.grey, textAlign: 'center', marginTop: 16}}>Suplemen, bukan ubat. Ada penyakit? Tanya doktor dulu.</div>
  </Panel></Beat>;
};

const Trust: React.FC = () => {
  const f = useCurrentFrame(), a = T(74.3);
  const row: [number, string][] = [[T(75.3), 'Halal'], [T(76.5), 'Cert JAKIM'], [T(78.4), 'KKM']];
  return <Beat from={a} to={T(79.4)}><Panel at={a} y={975} w={780} title="NHF: ada kelulusan">
    <div style={{display: 'flex', justifyContent: 'space-between'}}>{row.map(([at, t]) => <div key={t} style={{width: 230, height: 150, borderRadius: 18, background: P.soft, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      <Tick k={ease(f, at, at + 10)} /><span style={{...font(40, 88, 850), opacity: 0.35 + 0.65 * ease(f, at, at + 6)}}>{t}</span></div>)}</div>
    <div style={{marginTop: 16, textAlign: 'center', ...font(38, 95, 800), color: P.ink, ...rise(ease(f, row[2][0] + 3, row[2][0] + 12))}}>No. pendaftaran: MAL26026072N</div>
  </Panel></Beat>;
};

/** 60 kapsul = 60 malam. */
const Supply: React.FC = () => {
  const f = useCurrentFrame(), a = T(83.3), n = Math.floor(ease(f, a + 2, T(84.3), 0, 60)), k = ease(f, T(84.3), T(84.3) + 7);
  return <Beat from={a} to={T(85.02)}><Panel at={a} y={1000} w={780}>
    <div style={{display: 'flex', alignItems: 'center', gap: 32}}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 24px)', gap: 8}}>{Array.from({length: 60}, (_, i) => <i key={i} style={{width: 24, height: 36, borderRadius: 12, background: i < n ? (i < 30 ? P.blue : P.lime) : P.soft}} />)}</div>
      <div><div style={{...font(34, 90, 700), color: P.grey}}>60 kapsul</div><div style={{...font(62, 88, 850), marginTop: 14, ...rise(k)}}>2 bulan</div></div></div>
  </Panel></Beat>;
};

/** CTA: ulang empat simptom, kemudian ajakan. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(85.9), go = T(89.84), b = usePop(go, 11);
  const it: [string, string, string][] = [['tidur', 'Susah tidur', '62% 50%'], ['otot', 'Kejang otot', '45% 50%'], ['migraine', 'Migraine', '60% 50%'], ['period', 'Period cramp', '50% 50%']];
  const thumb = (i: number) => { const at = a + i * 9, p = ease(f, at, at + 9); return <div key={i} style={{width: 200, boxSizing: 'border-box', background: '#fff', borderRadius: 16, padding: 9, boxShadow: shade, opacity: p, transform: `translateY(${(1 - p) * 60}px) rotate(${i % 2 ? 2 : -2}deg)`}}>
    <Img src={staticFile(`media/magnesium/${it[i][0]}.jpg`)} style={{width: 182, height: 122, objectFit: 'cover', objectPosition: it[i][2], borderRadius: 8, display: 'block'}} /><div style={{...font(29, 85, 800), color: P.ink, textAlign: 'center', padding: '11px 0 4px'}}>{it[i][1]}</div></div>; };
  return <Beat from={a} to={99999}>
    <div style={abs(80, 1000, {width: 840, display: 'flex', justifyContent: 'space-between'})}>{it.map((_, i) => thumb(i))}</div>
    {f >= go && <div style={abs(70, 1208, {width: 860, display: 'flex', justifyContent: 'center'})}><div style={{...font(46, 92, 850), background: P.lime, color: P.ink, border: '6px solid #fff', borderRadius: 50, padding: '18px 36px', boxShadow: shade, transform: `scale(${b * (1 + 0.02 * Math.sin((f - go) / 4))})`}}>Mula malam ni</div></div>}
  </Beat>;
};

const Beats: React.FC = () => <><HookPhoto /><Cause /><Element /><Cortisol /><Muscle /><Pains /><Calm /><Sleep /><B6 /><HowTo /><Trust /><Supply /><Cta /></>;

const sfx: Sfx[] = [
  ['m2903', 6, 0.91, 0.28], ['m2568', T(15.62), 0, 0.3], ['m2364', T(16.94), 0.01, 0.28],
  ['m1490', T(1.6), 0.71, 0.26], ['m2358', T(4.26), 0.03, 0.26], ['m1489', T(9.9), 0.71, 0.28],
  ['m3005', T(27.2), 0.03, 0.26], ['m1489', T(28.95), 0.71, 0.28],
  ['m1430', T(30.5) + 2, 0.14, 0.34], ['m1430', T(32.76) + 2, 0.14, 0.34], ['m2358', T(36.54), 0.03, 0.28], ['m1430', T(41.38) + 2, 0.14, 0.34],
  ['m3005', T(47.9), 0.03, 0.24], ['m1492', T(51.3), 1.08, 0.24], ['m1490', T(54.6), 0.71, 0.24], ['m2350', T(57.3), 0.46, 0.22],
  ['m2364', T(58.82), 0.01, 0.28], ['m2568', T(59.8), 0, 0.3], ['m2568', T(61.76), 0, 0.3],
  ['m1490', T(68.92), 0.71, 0.24], ['m2358', T(69.44), 0.03, 0.26], ['m1120', T(71.3), 0.1, 0.4], ['m2585', T(73.06), 0, 0.24],
  ['m1485', T(74.3), 0.14, 0.18], ['m2568', T(75.3), 0, 0.32], ['m2568', T(76.5), 0, 0.32], ['ding', T(78.4), 0.15, 0.18],
  ['m1489', T(83.6), 0.71, 0.26], ['m3005', T(84.3), 0.03, 0.28],
  ...[0, 1, 2, 3].map((i): Sfx => ['m2358', T(85.9) + i * 9, 0.03, 0.2]), ['m2903', T(89.84) + 2, 0.91, 0.28], ['m2350', T(90.9), 0.46, 0.18],
];

export const video: VideoDef = {id: 'magnesium', edit, Beats, sfx, mirror: true, media: 'talk-hd', caption: {size: 50, color: '#C6F25A'},
  zoom: [1.04, 1, 1.06, 1, 1.05, 1, 1.05, 1, 1.05, 1, 1.05, 1, 1.04, 1, 1.04, 1, 1.04, 1, 1, 1.03, 1]};
