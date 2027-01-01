import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Beat, C, Sfx, Shot, Slab, VideoDef, abs, ease, font, shadow, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
const G = edit.segs.map((s) => s.from_), END = edit.total;
/** Segmen i dimainkan segerak dengan suaranya. */
const sync = (i: number, more: Partial<Shot> = {}): Shot => ({from: G[i], to: G[i + 1] ?? END, src: edit.segs[i].src, ...more});

// Footage asal ada teks TikTok terbakar pada 0-2.9, 4.8-6.25, 8.6-9.6, 12.7-13.9 dan 17.2-18.7:
// shot di sini mengelak masa itu, atau <Cover> menutupnya. Shot kamera depan terbalik, jadi di-flip.
const shots: Shot[] = [
  {from: 0, to: 17, src: 4.0, flip: true, zoom: 1.02, push: 0.3, ox: 50, oy: 25},
  {from: 17, to: G[1], src: 6.3, zoom: 1.05, push: 0.1, oy: 50, punch: true},
  {from: G[1], to: G[2], src: 5.27, rate: 0.8, push: 0},
  {from: G[2], to: G[3], src: 3.07, flip: true, zoom: 1.08, oy: 20, punch: true},
  sync(3, {flip: true}), sync(4, {flip: true, zoom: 1.06}), sync(5, {flip: true, zoom: 1.12}),
  {from: G[6], to: G[7], src: 7.87, rate: 0.8, flip: true, zoom: 1.15, oy: 40, ox: 75, punch: true},
  sync(7, {flip: true, push: 0}), sync(8, {flip: true, zoom: 1.12, oy: 20}),
  {from: G[9], to: G[10], src: 13.97, rate: 0.68, punch: true},
  {from: G[10], to: G[11], src: 15.53, zoom: 1.05, oy: 40},
  {from: G[11], to: G[12], src: 26.3, punch: true},
  sync(12, {zoom: 1.04}), sync(13, {zoom: 1.02, oy: 50}), sync(14, {punch: true}), sync(15, {zoom: 1.08, oy: 40}), sync(16),
  sync(17, {flip: true}), sync(18, {flip: true, zoom: 1.08, oy: 40}),
  {from: G[19], to: G[19] + 15, src: 46.75, flip: true, push: 0.08, oy: 40},
  {from: G[19] + 15, to: G[19] + 66, src: 0.5, flip: true, push: 0},
  {from: G[19] + 66, to: G[20], src: 49.35, flip: true, zoom: 1.1, oy: 25},
  {from: G[20], to: T(41.75), src: 40.63, flip: true, push: 0.05},
  {from: T(41.75), to: T(43.22), src: 41.75, flip: true, zoom: 1.1},
  {from: T(43.22), to: G[21], src: 43.23, flip: true, zoom: 1.03, push: 0.08, oy: 30},
  {from: G[21], to: T(47.67), src: 45.93, flip: true},
  {from: T(47.67), to: G[22], src: 47.67, flip: true, zoom: 1.08, oy: 10},
  sync(22, {flip: true, zoom: 1.04, push: 0.08, oy: 20}), sync(23, {flip: true, zoom: 1.02, push: 0.06, punch: true}),
];

/** Kad yang mesti menutup teks lama: penuh dari frame pertama, hanya membal sedikit. */
const Cover: React.FC<{at: number; x: number; y: number; w: number; h: number; bg: string; children: React.ReactNode}> = ({at, x, y, w, h, bg, children}) => {
  const k = ease(useCurrentFrame(), at, at + 8);
  return <div style={abs(x, y, {width: w, height: h, background: bg, borderRadius: 18, boxShadow: shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${1.1 - 0.1 * k})`, overflow: 'hidden'})}>{children}</div>;
};

/** 1. "BIASA" dicoret: kain ni bukan biasa. */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), cut = T(4.66), k = ease(f, cut, cut + 7);
  return <Beat from={0} to={G[1]}>
    <Slab at={-8} x={70} y={990} bg={C.paper} fg={C.ink} size={84} wdth={105}>KAIN NI BUKAN</Slab>
    <div style={abs(70, 1110)}>
      <Slab at={T(4.2)} x={0} y={0} bg={C.yellow} fg={C.ink} size={150} wdth={110} rot={-2}>BIASA</Slab>
      <div style={abs(-14, 84, {width: 610 * k, height: 22, background: C.red, borderRadius: 11, transform: 'rotate(-5deg)'})} /></div>
  </Beat>;
};

const Cordura: React.FC = () => {
  const f = useCurrentFrame(), a = G[1];
  return <Beat from={a} to={G[2] + 5}>{f < G[2] && <>
    <Cover at={a} x={70} y={560} w={510} h={270} bg={C.paper}>
      <span style={{...font(40, 95, 600), color: C.maroon}}>Nama kain dia</span>
      <span style={{...font(100, 80, 900), color: C.ink, clipPath: `inset(0 ${100 - 100 * ease(f, T(5.5), T(5.5) + 9)}% 0 0)`}}>CORDURA</span>
    </Cover></>}</Beat>;
};

const OneOnly: React.FC = () => <Beat from={G[2]} to={G[3]}>
  <Slab at={G[2] + 1} x={70} y={1130} bg={C.yellow} fg={C.ink} size={112} wdth={100} rot={-2}>ONE & ONLY</Slab></Beat>;

/** 2. Keratan rentas: air melantun di atas kain, barang di bawah kekal kering. */
const Water: React.FC = () => {
  const f = useCurrentFrame(), a = T(20.06), dry = T(24.15), p = usePop(a), W = 440, line = 190;
  const drop = (i: number) => {
    const t = ((f - a + i * 11) % 30) / 30, x0 = 50 + ((i * 131) % 340);
    const fall = Math.min(1, t / 0.45), b = Math.max(0, (t - 0.45) / 0.55), dir = i % 2 ? 1 : -1;
    const y = b ? line - 22 - Math.sin(b * Math.PI * 0.8) * 60 : interpolate(fall * fall, [0, 1], [-30, line - 22]);
    return <g key={i} opacity={1 - b} transform={`translate(${x0 + dir * b * 70} ${y}) scale(${b ? 0.7 : 1})`}><path d="M0 -26 C12 -8 16 0 16 8 A16 16 0 0 1 -16 8 C-16 0 -12 -8 0 -26 Z" fill="#38A7E8" stroke={C.ink} strokeWidth={4} /></g>;
  };
  return <Beat from={a} to={G[6]}>
    <div style={abs(70, 920, {width: W, height: 370, background: C.paper, borderRadius: 26, overflow: 'hidden', boxShadow: shadow, transform: `translateX(${(1 - p) * -560}px)`})}>
      <svg width={W} height={290} viewBox={`0 0 ${W} 290`} style={abs(0, 0)}>
        {[0, 1, 2, 3, 4].map(drop)}
        <rect x={0} y={line} width={W} height={100} fill={C.red} />
        <rect x={0} y={line - 6} width={W} height={26} fill={C.ink} />
        {Array.from({length: 28}, (_, i) => <path key={i} d={`M${i * 16} ${line + 18} l12 -22`} stroke="#8b7a80" strokeWidth={3} />)}
        <g transform={`translate(${W / 2 - 30} ${line + 32})`}><rect x={-60} width={80} height={46} rx={8} fill={C.ink} /><rect x={-54} y={6} width={60} height={34} rx={3} fill="#fff" /><rect x={44} y={4} width={76} height={40} rx={7} fill={C.yellow} stroke={C.ink} strokeWidth={5} /></g>
      </svg>
      <div style={abs(0, 290, {width: W, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', ...font(42, 78, 900), color: C.ink})}>{f < dry ? 'MACAM KALIS AIR' : 'BARANG TAK BASAH'}</div>
    </div></Beat>;
};

/** 3. Buckle: dua belah huruf berpisah bila ditarik, bercantum bila disambung. */
const Buckle: React.FC = () => {
  const f = useCurrentFrame(), a = G[6], open = T(9.1), snap = T(11.4);
  const gap = f < snap ? ease(f, open, open + 10, 0, 1) : ease(f, snap, snap + 4, 1, 0);
  const box: React.CSSProperties = {...font(74, 92, 900), height: 130, boxSizing: 'border-box', padding: '30px 24px 0', boxShadow: shadow};
  const kick = f >= snap ? Math.sin((f - snap) * 1.6) * 8 * ease(f, snap, snap + 10, 1, 0) : 0;
  return <><Beat from={a} to={G[9]}>
    <div style={abs(70, 1160, {width: 860, display: 'flex', justifyContent: 'center', transform: `translateX(${kick}px)`})}>
      {/* jalur di celah: medan magnet, juga menutup teks lama */}
      <div style={abs(330, 22, {width: 200, height: 86, background: C.red})} />
      <div style={{...box, position: 'relative', background: C.ink, color: C.paper, borderRadius: '16px 0 0 16px', transform: `translateX(${-34 * gap}px)`}}>BUCKLE</div>
      <div style={{...box, position: 'relative', background: C.yellow, color: C.ink, borderRadius: '0 16px 16px 0', transform: `translateX(${34 * gap}px)`}}>MAGNET</div></div></Beat>
    {f >= snap && <Beat from={snap} to={G[9]}><Slab at={snap} x={610} y={1040} bg={C.red} fg="#fff" size={70} rot={-5}>KLIK!</Slab></Beat>}</>;
};

/** 4. Kira ruang: bar lima petak terisi setiap kali ruang baru dibuka. */
const ROOMS: [number, string][] = [[G[9], 'RUANG UTAMA'], [G[10], 'POCKET DALAM'], [G[11], 'POCKET LEMBUT'], [G[14], 'ZIP JARING'], [G[17], 'RUANG BELAKANG']];
const Rooms: React.FC = () => {
  const f = useCurrentFrame(), n = ROOMS.filter(([a]) => f >= a).length, at = ROOMS[Math.max(0, n - 1)][0], p = usePop(at);
  return <Beat from={G[9]} to={G[19]}>
    <div style={abs(70, 1080, {...font(70, 92, 900), background: C.paper, color: C.ink, padding: '14px 22px 10px', borderRadius: 14, boxShadow: shadow, transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`, transformOrigin: 'left bottom'})}>{ROOMS[Math.max(0, n - 1)][1]}</div>
    <div style={abs(70, 1200, {display: 'flex', gap: 12})}>{ROOMS.map(([a], i) => <div key={i} style={{width: 120, height: 84, borderRadius: 14, boxSizing: 'border-box', border: `5px solid ${C.ink}`, background: f >= a ? C.yellow : 'rgba(251,246,238,.75)', color: f >= a ? C.ink : 'rgba(42,16,24,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...font(50, 100, 900), transform: `scale(${i === n - 1 ? 1.25 - 0.15 * p : 1})`}}>{i + 1}</div>)}</div>
  </Beat>;
};

/** 5. Harga: kad penuh dari awal kerana menutup teks lama. */
const Price: React.FC = () => {
  const f = useCurrentFrame(), a = G[19] + 15, k = (s: number) => ease(f, T(s), T(s) + 6);
  return <Beat from={a} to={G[20]}>
    <Cover at={a} x={70} y={735} w={860} h={240} bg={C.yellow}>
      <span style={{...font(106, 88, 900), color: C.ink}}>MAHAL-MAHAL</span>
      <span style={{...font(92, 88, 900), color: C.red, opacity: 0.22 + 0.78 * k(2.06), transform: `scale(${1.25 - 0.25 * k(2.06)})`}}>PUN TAK KISAH</span>
    </Cover></Beat>;
};
const Worth: React.FC = () => <Beat from={T(41.1)} to={T(42.4)}><Slab at={T(41.1)} x={70} y={1120} bg={C.red} fg="#fff" size={128} wdth={105} rot={-3}>WORTH IT</Slab></Beat>;

/** 6. Beli sekali, garisan guna terus memanjang. */
const Long: React.FC = () => {
  const f = useCurrentFrame(), a = T(47.67), b = T(48.46), p = usePop(a), k = ease(f, b, b + 26);
  return <Beat from={a} to={G[22]}>
    <div style={abs(70, 1110, {width: 860, height: 180, background: C.paper, borderRadius: 26, boxShadow: shadow, transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 1.5)})}>
      <div style={abs(36, 26, {...font(54, 92, 900), color: C.ink})}>BELI 1X</div>
      <div style={abs(470, 26, {width: 354, textAlign: 'right', ...font(54, 92, 900), color: C.red, opacity: k})}>PAKAI LAMA</div>
      <div style={abs(36, 112, {width: 788, height: 28, borderRadius: 14, background: 'rgba(42,16,24,.14)'})}><div style={{width: 28 + 760 * k, height: 28, borderRadius: 14, background: C.yellow, boxShadow: `inset 0 0 0 5px ${C.ink}`}} /></div>
    </div></Beat>;
};

/** 7. CTA beg kuning. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(51.5), b = T(52.18), q = usePop(b, 9, 200);
  const hop = f > b + 12 ? Math.abs(Math.sin((f - b - 12) / 5)) * -18 : 0;
  return <Beat from={a} to={G[23]}>
    <Slab at={a} x={270} y={1080} bg={C.paper} fg={C.ink} size={58} wdth={95}>Link dekat</Slab>
    <Slab at={b} x={270} y={1175} bg={C.yellow} fg={C.ink} size={88} wdth={95}>BEG KUNING</Slab>
    {f >= b && <svg width={180} height={197} viewBox="0 0 210 230" style={abs(70, 1090, {transform: `translateY(${hop}px) scale(${q})`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 12px 18px rgba(30,8,16,.4))'})}>
      <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M24 74 H186 L200 218 H10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={C.ink} strokeWidth={11} strokeLinecap="round" /></svg>}
  </Beat>;
};
const Tough: React.FC = () => <Beat from={T(54.4)} to={99999}><Slab at={T(54.4)} x={70} y={1150} bg={C.yellow} fg={C.ink} size={112} wdth={92} rot={-2}>TAHAN LASAK</Slab></Beat>;

const Beats: React.FC = () => <><Hook /><Cordura /><OneOnly /><Water /><Buckle /><Rooms /><Price /><Worth /><Long /><Cta /><Tough /></>;

const sfx: Sfx[] = [
  ['m2903', 17, 0.91, 0.3], ['m2358', T(4.2), 0.03, 0.26], ['m1490', T(4.66) + 2, 0.71, 0.26],
  ['m1485', G[1], 0.14, 0.24], ['m2350', T(5.5) + 2, 0.46, 0.2], ['m2364', G[2] + 1, 0.01, 0.28],
  ['m1489', T(20.06), 0.71, 0.3], ['m2358', T(20.76), 0.03, 0.22], ['m3005', T(21.66), 0.03, 0.22], ['m1120', T(24.15), 0.1, 0.4],
  ['m1490', G[6], 0.71, 0.28], ['m2568', T(9.1), 0, 0.34], ['m2585', T(11.4), 0, 0.36], ['m2364', T(11.4), 0.01, 0.26],
  ...ROOMS.flatMap(([a], i): Sfx[] => [['m2358', a + 1, 0.03, 0.26 + i * 0.015], ...(i === 0 || i === 2 || i === 4 ? [['m1490', a, 0.71, 0.2] as Sfx] : [])]),
  ['m1492', G[19] + 15, 1.08, 0.26], ['m1485', G[19] + 15, 0.14, 0.24], ['m2903', T(2.06) + 2, 0.91, 0.26],
  ['m2364', T(41.1), 0.01, 0.32], ['m1489', T(43.22), 0.71, 0.24],
  ['m1489', T(47.67), 0.71, 0.26], ['m2350', T(48.46) + 12, 0.46, 0.18],
  ['m3005', T(51.5), 0.03, 0.26], ['m2356', T(52.18), 0.05, 0.26],
  ['m1490', G[23], 0.71, 0.24], ['m2903', T(54.4) + 2, 0.91, 0.26], ['ding', T(55.8), 0.15, 0.18],
];

export const video: VideoDef = {id: 'sling-bag-cordura', edit, shots, Beats, sfx};
