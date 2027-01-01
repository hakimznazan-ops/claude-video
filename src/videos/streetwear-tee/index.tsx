import React from 'react';
import {Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Beat, Sfx, Tee, VideoDef, abs, ease, loadFont, timeline, usePop} from '../../lib';
import edit from './edit.json';

const ID = 'streetwear-tee';
const T = timeline(edit);
loadFont('Anton', 'Anton.woff2');
loadFont('Playfair', 'PlayfairDisplay-BlackItalic.woff2');

// Warna diambil terus dari print baju: biru ais, pink, hitam.
const K = {ink: '#0E0E11', paper: '#F4F2EE', ice: '#BFDDF5', pink: '#FF8CCB', bag: '#FFCB1F', grey: '#8C8C93'};
const anton = (size: number): React.CSSProperties => ({fontFamily: 'Anton', fontWeight: 400, fontSize: size, lineHeight: 1.12, letterSpacing: size * 0.01, whiteSpace: 'nowrap', textTransform: 'uppercase'});
const serif = (size: number): React.CSSProperties => ({fontFamily: 'Playfair', fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.015, whiteSpace: 'nowrap'});
const sh = '0 18px 44px rgba(0,0,0,.42)';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Hang tag baju: lubang, tali, berayun bila masuk. */
const Tag: React.FC<{at: number; x: number; y: number; w: number; h: number; bg?: string; fg?: string; rot?: number; fall?: number; children: React.ReactNode}> = ({at, x, y, w, h, bg = K.paper, fg = K.ink, rot = 0, fall, children}) => {
  const f = useCurrentFrame(), p = usePop(at, 12, 190);
  if (f < at) return null;
  const swing = Math.sin((f - at) / 4.5) * 7 * Math.exp(-(f - at) / 16);
  const d = fall !== undefined ? Math.max(0, f - fall) : 0;
  return <div style={abs(x, y, {width: w, height: h, transformOrigin: '50% 0%', transform: `translate(${(x > 540 ? 1 : -1) * d * 16}px, ${(1 - p) * -60 + d * d * 5}px) rotate(${rot + swing + d * (x > 540 ? -2.5 : 2.5)}deg) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) * interpolate(d, [4, 10], [1, 0], clamp)})}>
    <div style={{position: 'absolute', inset: 0, background: bg, color: fg, boxShadow: sh, clipPath: 'polygon(14% 0, 86% 0, 100% 15%, 100% 100%, 0 100%, 0 15%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 34, boxSizing: 'border-box'}}>{children}</div>
    <div style={{position: 'absolute', left: '50%', top: 20, width: 30, height: 30, marginLeft: -15, borderRadius: 15, background: K.ink, border: `6px solid ${K.grey}`, boxSizing: 'border-box'}} />
  </div>;
};
const Strike: React.FC<{at: number; w: number}> = ({at, w}) => {
  const k = ease(useCurrentFrame(), at, at + 6);
  return <svg width={w} height={120} viewBox="0 0 300 120" preserveAspectRatio="none" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -w / 2, marginTop: -44}}>
    <path d="M6 92 C90 74 190 44 294 22" fill="none" stroke={K.pink} strokeWidth={19} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 2`} opacity={k > 0 ? 1 : 0} /></svg>;
};
const Price: React.FC<{at: number; x: number; y: number; size: number}> = ({at, x, y, size}) => {
  const p = usePop(at, 13, 260);
  if (useCurrentFrame() < at) return null;
  return <div style={abs(x, y, {...anton(size), background: K.pink, color: K.ink, padding: `0 ${size * 0.13}px`, boxShadow: sh, opacity: Math.min(1, p * 2), transformOrigin: 'left center', transform: `scale(${interpolate(p, [0, 1], [1.4, 1])}) rotate(${-3 * p}deg)`})}>RM45</div>;
};
const Note: React.FC<{at: number; y: number}> = ({at, y}) => <div style={abs(COL, y, {fontFamily: 'Archivo', fontWeight: 650, fontSize: 24, lineHeight: 1.2, whiteSpace: 'nowrap', background: K.ink, color: K.paper, padding: '8px 12px', opacity: ease(useCurrentFrame(), at, at + 8)})}>Ikut promosi semasa,<br />harga boleh berubah</div>;

// Ruang kosong: lajur kiri kepala (x 74-330, y 250-720) dan jalur kain hitam antara leher dan print.
const COL = 74;
const out: React.CSSProperties = {color: '#fff', WebkitTextStroke: `9px ${K.ink}`, paintOrder: 'stroke fill'};

/** 1. Hook: tag harga di kiri dan kanan kepala dipangkah lalu jatuh, kemudian harga sebenar. */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), b = T(1.68), drop = T(2.62), low = T(3.96), pr = T(4.92), mv = T(5.62);
  const m = ease(f, mv, mv + 9);
  const tag = (at: number, x: number, t: string, cut: number, rot: number, fall: number) => <Tag at={at} x={x} y={262} w={200} h={262} rot={rot} fall={fall} bg={K.ink} fg={K.paper}><span style={serif(34)}>jangan beli</span><span style={anton(80)}>{t}</span><Strike at={cut} w={186} /></Tag>;
  return <Beat from={0} to={T(7.4)}>
    {tag(-9, COL, 'RM60', T(0.5), -3, drop)}{tag(b, 724, 'RM50', T(2.2), 3, drop + 3)}
    {f >= low && <div style={abs(COL + 6, 632, {...serif(74), ...out, opacity: ease(f, low, low + 8) * (1 - m), transform: `translateX(${(1 - ease(f, low, low + 8)) * -60}px)`})}>tak sampai pun</div>}
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-430 * m}px) scale(${1 - 0.22 * m})`, transformOrigin: `${COL}px 720px`}}><Price at={pr} x={COL + 6} y={722} size={150} /></div>
    {f >= mv + 6 && <><div style={abs(COL, 246, {...anton(36), color: K.ink, background: K.ice, padding: '0 12px', opacity: ease(f, mv + 6, mv + 12)})}>tak sampai</div><Note at={mv + 8} y={442} /></>}
  </Beat>;
};

/** 2. Label tenunan: kain bertindih jadi tebal, kemudian angin lalu. */
const Fabric: React.FC = () => {
  const f = useCurrentFrame(), a = T(7.8), g = T(8.28), c = T(10.64);
  const p = usePop(a, 15, 180), n = Math.round(interpolate(f, [g, g + 16], [90, 230], clamp)), air = ease(f, c, c + 8);
  return <Beat from={a} to={T(11.98)}>
    <div style={abs(COL + 8, 262, {width: 238, height: 330, background: K.ink, color: K.paper, boxShadow: sh, border: `2px dashed ${K.grey}`, outline: `8px solid ${K.ink}`, boxSizing: 'border-box', padding: '12px 18px', transform: `translateX(${(1 - p) * -400}px)`})}>
      <div style={{...serif(38), color: K.ice}}>kain cotton</div>
      <div style={{...anton(122), fontVariantNumeric: 'tabular-nums', lineHeight: 1.08}}>{n}</div>
      <div style={{...anton(44), color: K.pink, marginTop: -4}}>gsm</div>
      <div style={{position: 'relative', height: 60, marginTop: 8}}>
        <div style={{display: 'flex', flexDirection: 'column-reverse', gap: 5, opacity: 1 - air, position: 'absolute', inset: 0}}>{[0, 1, 2, 3].map((i) => <div key={i} style={{height: 9, background: i % 2 ? K.pink : K.ice, width: `${ease(f, g + 2 + i * 5, g + 8 + i * 5) * 100}%`}} />)}</div>
        <svg width={198} height={60} viewBox="0 0 198 60" style={{position: 'absolute', left: 0, top: 0, opacity: air}}>{[16, 44].map((y, i) => <path key={y} d={`M0 ${y} q25 -24 50 0 t50 0 t50 0 t50 0`} fill="none" stroke={K.ice} strokeWidth={9} strokeLinecap="round" strokeDasharray="80 34" strokeDashoffset={-(f - c) * (6 + i * 2)} />)}</svg>
      </div>
    </div>
  </Beat>;
};

/** 3. Print kekal masa basuh: dram berpusing, print tak tanggal. */
const Wash: React.FC = () => {
  const f = useCurrentFrame(), a = T(16.18), w = T(16.7);
  const p = usePop(a, 14, 190), spin = Math.max(0, f - w) * 13 + Math.max(0, f - a) * 2;
  return <Beat from={a} to={T(17.5)}>
    <div style={abs(COL, 258, {width: 360, height: 380, background: K.paper, boxShadow: sh, transform: `scale(${p * 0.72})`, transformOrigin: 'left top'})}>
      <div style={{position: 'absolute', left: 28, top: 22, width: 92, height: 16, background: K.ink}} /><div style={{position: 'absolute', right: 28, top: 16, width: 28, height: 28, borderRadius: 14, background: K.pink}} />
      <div style={{position: 'absolute', left: 35, top: 62, width: 290, height: 290, borderRadius: 145, background: K.ice, border: `16px solid ${K.ink}`, boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 24, top: 24, width: 210, height: 210, transform: `rotate(${spin}deg)`}}>
          <Tee w={210} fill={K.ink} stroke={K.ink} /><svg width={210} height={210} viewBox="0 0 200 200" style={{position: 'absolute', left: 0, top: 0}}><path d="M72 76 L128 70 L122 92 L132 120 L112 108 L104 142 L94 110 L76 132 L82 100 Z" fill={K.pink} /></svg></div>
        <div style={{position: 'absolute', left: -20, right: -20, bottom: -30, height: 100, borderRadius: '50%', background: 'rgba(80,150,205,.5)', transform: `rotate(${Math.sin(f / 4) * 7}deg)`}} />
      </div></div>
  </Beat>;
};

/** 4. Lencana kecil di atas print belakang; print dibiar nampak penuh. */
const Double: React.FC = () => {
  const a = T(19.94), p = usePop(a, 12, 230);
  return <Beat from={a} to={T(21.06)}>
    <div style={abs(COL, 470, {display: 'flex', alignItems: 'center', gap: 20, background: K.pink, color: K.ink, padding: '4px 26px', boxShadow: sh, transform: `translateX(${(1 - p) * -640}px)`})}><span style={anton(70)}>Double</span><span style={serif(68)}>side</span></div>
  </Beat>;
};

/** 5. Beg kuning memuntahkan banyak design, kemudian satu dipilih. */
const INKS: [string, string][] = [[K.ink, K.pink], [K.paper, K.ink], [K.ice, K.ink], [K.pink, K.paper], [K.grey, K.ice], [K.ink, K.ice]];
const PRINTS = ['M70 76 L130 70 L122 96 L134 122 L110 108 L102 142 L92 110 L74 134 L80 100 Z', 'M100 70 L110 96 L136 98 L116 114 L124 140 L100 124 L76 140 L84 114 L64 98 L90 96 Z', 'M68 78 H132 V90 H68 Z M68 98 H132 V110 H68 Z M68 118 H110 V130 H68 Z', 'M100 134 C60 108 70 74 100 92 C130 74 140 108 100 134 Z', 'M72 72 L128 136 M128 72 L72 136', 'M100 72 a32 32 0 1 0 .1 0 M100 88 a16 16 0 1 0 .1 0'];
const Bag: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => <svg width={w} height={w * 1.1} viewBox="0 0 210 230" style={{filter: 'drop-shadow(0 14px 20px rgba(0,0,0,.45))', ...style}}>
  <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={K.ink} strokeWidth={13} strokeLinecap="round" /><path d="M24 74 H186 L200 218 H10 Z" fill={K.bag} stroke={K.ink} strokeWidth={9} strokeLinejoin="round" /><path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={K.ink} strokeWidth={11} strokeLinecap="round" /></svg>;
const SPOT: [number, number][] = [[COL, 262], [COL, 412], [796, 262], [796, 412], [796, 562]];
const Rack: React.FC = () => {
  const f = useCurrentFrame(), a = T(28.98), out = T(29.56), pick = T(31.5);
  const p = usePop(a, 11, 210), s = usePop(pick, 10, 240);
  return <Beat from={a} to={T(32.04)}>
    {SPOT.map(([x, y], i) => {
      const at = out + i * 5, k = ease(f, at, at + 9); if (f < at) return null;
      const on = i === 1, left = i < 2, sel = on ? 1 + 0.16 * s : 1 - 0.08 * Math.min(1, s);
      return <div key={i} style={abs(x, left ? 600 + (y - 600) * k : y, {width: 134, height: 138, transform: `translateX(${left ? 0 : (1 - k) * 180}px) rotate(${(1 - k) * -90 + (i % 2 ? 3 : -3)}deg) scale(${(0.3 + 0.7 * k) * sel})`, opacity: on ? 1 : 1 - 0.4 * Math.min(1, s), zIndex: on ? 3 : 1, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.45))'})}>
        <Tee w={134} fill={INKS[i][0]} stroke={i === 0 ? K.paper : K.ink} sw={5} /><svg width={134} height={134} viewBox="0 0 200 200" style={{position: 'absolute', left: 0, top: 0}}><path d={PRINTS[i]} fill={i === 4 ? 'none' : INKS[i][1]} stroke={INKS[i][1]} strokeWidth={i === 4 ? 16 : 0} fillRule="evenodd" /></svg>
        {on && f >= pick && <div style={{position: 'absolute', right: -8, top: -8, width: 52, height: 52, borderRadius: 26, background: K.pink, border: `4px solid ${K.ink}`, boxSizing: 'border-box', transform: `scale(${s})`}}><svg viewBox="0 0 52 52" width={44} height={44}><path d="M13 27 L23 37 L40 16" fill="none" stroke={K.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
      </div>;
    })}
    <Bag w={150} style={{position: 'absolute', left: COL, top: 568, transform: `scale(${p}) rotate(${f > out && f < out + 28 ? Math.sin(f * 1.3) * 5 : 0}deg)`, transformOrigin: 'center bottom', zIndex: 4}} />
  </Beat>;
};

/** 6. Kotak komen sedang ditaip. */
const Comment: React.FC = () => {
  const f = useCurrentFrame(), a = T(32.1), t = T(32.74), full = 'Tinggi 170cm, berat 65kg';
  const p = usePop(a, 15, 200), n = Math.round(interpolate(f, [t, t + 15], [0, full.length], clamp));
  return <Beat from={a} to={T(33.6)}>
    <div style={abs(COL + 6, 694, {transform: `translateY(${(1 - p) * 80}px)`, opacity: Math.min(1, p * 1.5)})}>
      <div style={{...serif(76), ...out, marginBottom: 12}}>{f < t ? 'tak tahu saiz?' : <>komen <span style={{color: K.pink}}>tinggi &amp; berat</span></>}</div>
      <div style={{width: 760, height: 104, background: K.paper, borderRadius: 52, boxShadow: sh, display: 'flex', alignItems: 'center', gap: 20, padding: '0 18px', boxSizing: 'border-box', fontFamily: 'Archivo', fontWeight: 650, fontSize: 46, color: n ? K.ink : K.grey, whiteSpace: 'nowrap'}}>
        <svg width={70} height={70} viewBox="0 0 84 84"><circle cx={42} cy={42} r={42} fill={K.pink} /><circle cx={42} cy={33} r={14} fill={K.ink} /><path d="M16 68 C20 48 64 48 68 68" fill={K.ink} /></svg>
        <span>{n ? full.slice(0, n) : 'Komen sini'}<span style={{opacity: f % 14 < 8 ? 1 : 0, color: K.pink}}>|</span></span></div></div>
  </Beat>;
};

/** 7. Baju biasa dipangkah, diganti print sebenar dari footage. */
const Shot: React.FC<{src: number; w: number; h: number; ox: number; oy: number; sw: number}> = ({src, w, h, ox, oy, sw}) => <div style={{width: w, height: h, overflow: 'hidden', position: 'relative'}}>
  <Freeze frame={0}><OffthreadVideo muted src={staticFile(`media/${ID}/talk.mp4`)} trimBefore={Math.round(src * 30)} style={{position: 'absolute', width: sw, left: -ox, top: -oy, filter: 'contrast(1.06) saturate(1.1)'}} /></Freeze></div>;
const Swap: React.FC = () => {
  const f = useCurrentFrame(), a = T(38.52), x = T(39.42), b = T(39.9), q = usePop(b, 14, 170), p = usePop(a, 14, 190);
  const d = Math.max(0, f - b);
  return <Beat from={a} to={T(42.05)}>
    {d < 12 && <div style={abs(COL, 262, {width: 232, height: 270, background: '#D9D9DB', boxShadow: sh, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - p) * 120 + d * d * 6}px) rotate(${-3 - d * 2}deg)`, opacity: Math.min(1, p * 1.6) * (1 - d / 12)})}>
      <Tee w={170} fill="#F1F1F1" stroke={K.grey} /><span style={{...anton(42), color: '#5E5E66'}}>baju biasa</span><Strike at={x} w={224} /></div>}
    {f >= b && <div style={abs(COL, 262, {background: K.paper, padding: '10px 10px 6px', boxShadow: sh, transform: `translateX(${(1 - q) * -330}px) rotate(${-10 + 7 * q}deg)`, opacity: Math.min(1, q * 2)})}>
      <Shot src={18.9} w={218} h={222} ox={137} oy={286} sw={364} /><div style={{...serif(36), color: K.ink, textAlign: 'center'}}>naik taraf</div></div>}
  </Beat>;
};

/** 8. CTA: harga kekal di skrin, beg kuning melantun. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(33.66), pr = a + 6, bag = T(34.84), q = usePop(bag, 9, 200);
  const hop = f > bag + 12 ? Math.abs(Math.sin((f - bag - 12) / 5)) * -26 : 0;
  return <Beat from={a} to={99999}>
    <div style={abs(COL + 6, 248, {...serif(46), lineHeight: 1.25, ...out, WebkitTextStroke: `7px ${K.ink}`, opacity: ease(f, a, a + 7), transform: `translateX(${(1 - ease(f, a, a + 7)) * -60}px)`})}>jangan<br />bayar lebih</div>
    {f >= pr && <div style={abs(COL, 372, {...anton(38), color: K.ink, background: K.ice, padding: '0 12px', boxShadow: sh, opacity: ease(f, pr, pr + 5)})}>tak sampai</div>}
    <Price at={pr + 2} x={COL} y={424} size={116} />
    <Note at={pr + 10} y={568} />
    {f >= bag && <Bag w={118} style={{position: 'absolute', left: COL + 10, top: 660, transform: `translateY(${hop * 0.5}px) scale(${q})`, transformOrigin: 'center bottom'}} />}
  </Beat>;
};

const Flash: React.FC<{at: number}> = ({at}) => <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: interpolate(useCurrentFrame() - at, [-1, 0, 6], [0, 0.45, 0], clamp)}} />;
const Beats: React.FC = () => <><Hook /><Fabric /><Wash /><Double /><Rack /><Comment /><Swap /><Cta /><Flash at={T(18.44)} /></>;

const sfx: Sfx[] = [
  ['m2364', 2, 0.01, 0.26], ['m1490', T(0.58), 0.71, 0.3], ['m2364', T(1.7), 0.01, 0.28], ['m1490', T(2.28), 0.71, 0.3], ['m1489', T(2.72), 0.71, 0.3], ['m2903', T(5.0), 0.91, 0.36], ['m1489', T(5.7), 0.71, 0.2],
  ['m1490', T(7.9), 0.71, 0.24], ['m1120', T(8.4), 0.1, 0.4], ['m1485', T(8.84), 0.14, 0.2], ['m1489', T(10.7), 0.71, 0.3],
  ['m2350', T(13.1), 0.46, 0.18],
  ['m1492', T(14.1), 1.08, 0.2], ['m3005', T(16.2), 0.03, 0.28], ['m1489', T(16.8), 0.71, 0.32],
  ['m1430', T(18.44), 0.14, 0.36], ['m1490', T(20.0), 0.71, 0.28],
  ['m2358', T(28.98), 0.03, 0.3], ...[0, 1, 2, 3, 4].map((i): Sfx => ['m3005', T(29.56) + i * 5 + 4, 0.03, 0.18]), ['m2568', T(31.52), 0, 0.36],
  ['m2356', T(32.12), 0.05, 0.24], ['m1120', T(32.8), 0.1, 0.3], ['m1120', T(33.2), 0.1, 0.3],
  ['m1485', T(38.55), 0.14, 0.2], ['m1490', T(39.48), 0.71, 0.28], ['m2903', T(40.0), 0.91, 0.3],
  ['m1489', T(33.68), 0.71, 0.26], ['m1485', T(33.94), 0.14, 0.24], ['m2358', T(34.86), 0.03, 0.34], ['ding', T(35.45), 0.15, 0.22],
];

/** Kapsyen duduk di kain kosong antara leher dan print; null bila grafik sudah menyebut ayat yang sama. */
const BANDS: [number, number | null][] = [[0, null], [T(2.84), 750], [T(3.94), null], [T(5.68), 665], [T(7.78), 690], [T(9.97), 800], [T(12.48), 690], [T(14.0), 440], [T(15.96), 730], [T(18.05), 712], [T(19.92), null], [T(20.38), 712], [T(21.44), 790], [T(28.78), 765], [T(32.04), null], [T(37.9), 665], [T(33.7) - 3, 775]];
const capTop = (f: number) => BANDS.filter(([a]) => f >= a - 2).pop()![1];

export const video: VideoDef = {
  id: ID, edit, Beats, sfx, zoom: [1, 1.05, 1, 1, 1, 1.05, 1, 1.06],
  captions: {gap: 16, top: capTop, word: (w, said) => w.key
    ? {opacity: said ? 1 : 0.85, fontVariantNumeric: 'lining-nums', ...serif(86), color: said ? K.pink : '#fff', WebkitTextStroke: `9px ${K.ink}`, textTransform: /^rm/i.test(w.t) ? 'none' : 'lowercase'}
    : {opacity: said ? 1 : 0.85, ...anton(68), color: '#fff', WebkitTextStroke: `9px ${K.ink}`}},
};
