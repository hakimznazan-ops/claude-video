import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Beat, C, Sfx, Shot, Slab, VideoDef, abs, ease, font, shadow, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
const G = edit.segs.map((s) => s.from_), END = edit.total;
/** Segmen i dimainkan segerak dengan suaranya. */
const sync = (i: number, more: Partial<Shot> = {}): Shot => ({from: G[i], to: G[i + 1] ?? END, src: edit.segs[i].src, ...more});

// Footage asal ada teks TikTok terbakar. clean.py memadam 4.85-6.27 dan 8.6-9.62;
// shot di sini mengelak 0-3, 12.7-13.9 dan 17.2-18.7. Shot kamera depan terbalik, jadi di-flip.
const shots: Shot[] = [
  {from: 0, to: 17, src: 4.0, flip: true, zoom: 1.02, push: 0.15, oy: 25},
  {from: 17, to: G[1], src: 6.3, zoom: 1.05, push: 0.1, oy: 50, punch: true},
  {from: G[1], to: G[2], src: 5.27, rate: 0.8, push: 0.05, ox: 75, oy: 40},
  {from: G[2], to: G[3], src: 3.35, rate: 0.8, flip: true, oy: 20, punch: true},
  sync(3, {flip: true}), sync(4, {flip: true}), sync(5, {flip: true}),
  {from: G[6], to: G[7], src: 7.87, rate: 0.95, flip: true, zoom: 1.1, oy: 40, ox: 75, punch: true},
  sync(7, {flip: true}), sync(8, {flip: true, zoom: 1.06, oy: 20}),
  {from: G[9], to: G[10], src: 14.1, rate: 0.55, down: 210, push: 0.02},
  {from: G[10], to: G[11], src: 15.05, rate: 0.48, down: 210, push: 0.02},
  {from: G[11], to: G[12], src: 26.3, punch: true},
  sync(12), sync(13, {oy: 50}), sync(14), sync(15, {oy: 40}), sync(16),
  sync(17, {src: 37.93, rate: 0.88, flip: true}), sync(18, {flip: true}),
  {from: G[19], to: G[19] + 27, src: 45.5, rate: 0.48, flip: true},
  {from: G[19] + 27, to: G[19] + 47, src: 49.0, rate: 0.6, flip: true},
  {from: G[19] + 47, to: G[20], src: 53.75, rate: 0.5, flip: true, punch: true},
  {from: G[20], to: T(41.75), src: 40.63, flip: true},
  {from: T(41.75), to: T(43.22), src: 41.75, flip: true},
  {from: T(43.22), to: G[21], src: 43.23, flip: true, push: 0.04, oy: 20},
  {from: G[21], to: T(47.67), src: 45.93, flip: true, push: 0},
  {from: T(47.67), to: G[22], src: 48.2, rate: 0.6, flip: true},
  sync(22, {flip: true}), sync(23, {flip: true, push: 0}),
];

/** Kapsyen berpindah antara ruang kosong: dada bila beg di bawah, rumput di atas bila beg dekat, torso bila beg diangkat. */
const ZONES: [number, number | null][] = [
  [0, null], [G[1], 1345], [G[3], 325], [G[6], 1345], [G[9], 345], [G[12], 1365], [G[17], 440],
  [G[19], 1350], [G[20], 455], [T(41.75), 740], [T(43.22), 1365], [T(44.38), 1060], [G[21], 1365], [G[22], 660], [G[23], 1368],
];
const capY = (f: number) => ZONES.filter(([a]) => f >= a).pop()![1];

/** 1. Hook di bawah beg: "BIASA" dicoret. Kapsyen dimatikan supaya hanya satu teks. */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), cut = T(4.66), k = ease(f, cut, cut + 7);
  return <Beat from={0} to={G[1]}>
    <Slab at={-8} x={70} y={1170} bg={C.paper} fg={C.ink} size={60} wdth={105}>KAIN NI BUKAN</Slab>
    <div style={abs(70, 1262)}>
      <Slab at={T(4.2)} x={0} y={0} bg={C.yellow} fg={C.ink} size={110} wdth={110}>BIASA</Slab>
      <div style={abs(-10, 62, {width: 450 * k, height: 16, background: C.red, borderRadius: 8, transform: 'rotate(-4deg)'})} /></div>
  </Beat>;
};

/** 2. Ikon kecil di tepi kapsyen: titisan melantun dari kain. */
const Water: React.FC = () => {
  const f = useCurrentFrame(), a = T(20.36), p = usePop(a), t = ((f - a) % 26) / 26;
  const b = Math.max(0, (t - 0.5) * 2), y = b ? 52 - Math.sin(b * Math.PI * 0.8) * 26 : interpolate((t * 2) ** 2, [0, 1], [-20, 52]);
  return <Beat from={a} to={G[6]}>
    <svg width={78} height={78} viewBox="0 0 104 104" style={abs(852, 326, {background: C.paper, borderRadius: 24, boxShadow: shadow, transform: `scale(${p})`})}>
      <g opacity={1 - b} transform={`translate(${52 + b * 30} ${y}) scale(${b ? 0.7 : 1})`}><path d="M0 -26 C12 -8 16 0 16 8 A16 16 0 0 1 -16 8 C-16 0 -12 -8 0 -26 Z" fill="#38A7E8" stroke={C.ink} strokeWidth={4} /></g>
      <rect x={12} y={78} width={80} height={12} rx={6} fill={C.ink} /></svg></Beat>;
};

/** 3. Cip kecil atas kapsyen, di torso; jadi KLIK! bila buckle bercantum. */
const Buckle: React.FC = () => {
  const f = useCurrentFrame(), snap = T(11.4), a = T(9.76);
  return <Beat from={a} to={G[9]}>
    <div style={abs(70, 1255, {width: 860, display: 'flex', justifyContent: 'center'})}><div style={{position: 'relative', width: 340, height: 70}}>
      {f < snap ? <Slab at={a} x={0} y={0} bg={C.paper} fg={C.ink} size={42} wdth={92}>BUCKLE MAGNET</Slab>
        : <Slab at={snap} x={90} y={-12} bg={C.yellow} fg={C.ink} size={60}>KLIK!</Slab>}</div></div></Beat>;
};

/** 4. Kira ruang: satu cip kecil di latar, bukan atas beg. */
const ROOMS: [number, number, string, number][] = [[G[9], G[10], 'RUANG UTAMA', 262], [G[10], G[11], 'POCKET DALAM', 262], [G[11], G[12], 'POCKET LEMBUT', 262], [G[14], G[15], 'ZIP JARING', 262], [G[17], G[19], 'RUANG BELAKANG', 362]];
const Rooms: React.FC = () => {
  const f = useCurrentFrame(), i = ROOMS.findIndex(([a, b]) => f >= a && f < b), p = usePop(i < 0 ? 0 : ROOMS[i][0]);
  if (i < 0) return null;
  return <div style={abs(70, ROOMS[i][3], {width: 860, display: 'flex', justifyContent: 'center'})}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.paper, color: C.ink, borderRadius: 14, padding: '9px 16px 7px 9px', boxShadow: shadow, transform: `scale(${0.8 + 0.2 * p})`}}>
      <span style={{...font(36, 95, 900), background: C.yellow, borderRadius: 8, padding: '8px 12px 5px'}}>{i + 1}/5</span><span style={font(38, 92, 900)}>{ROOMS[i][2]}</span></div></div>;
};

/** 5. Beli sekali, garisan guna terus memanjang. Di torso, bawah beg. */
const Long: React.FC = () => {
  const f = useCurrentFrame(), a = T(48.1), k = ease(f, T(48.46), T(48.46) + 22), p = usePop(a);
  return <Beat from={a} to={G[22]}>
    <div style={abs(190, 1262, {width: 620, height: 76, background: C.paper, borderRadius: 18, boxShadow: shadow, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', boxSizing: 'border-box', color: C.ink})}>
      <span style={font(34, 92, 900)}>BELI 1X</span>
      <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(42,16,24,.15)'}}><div style={{width: `${8 + 92 * k}%`, height: 18, borderRadius: 9, background: C.yellow, boxShadow: `inset 0 0 0 4px ${C.ink}`}} /></div>
      <span style={{...font(34, 92, 900), color: C.red, opacity: 0.25 + 0.75 * k}}>PAKAI LAMA</span>
    </div></Beat>;
};

/** 6. CTA beg kuning, di lengan baju atas beg. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), b = T(52.18), q = usePop(b, 9, 200);
  const hop = f > b + 12 ? Math.abs(Math.sin((f - b - 12) / 5)) * -12 : 0;
  if (f < b) return null;
  return <Beat from={b} to={G[23]}>
    <svg width={104} height={114} viewBox="0 0 210 230" style={abs(240, 790, {transform: `translateY(${hop}px) scale(${q})`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 8px 12px rgba(30,8,16,.4))'})}>
      <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M24 74 H186 L200 218 H10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={C.ink} strokeWidth={11} strokeLinecap="round" /></svg>
    <Slab at={b} x={362} y={826} bg={C.yellow} fg={C.ink} size={56} wdth={95}>BEG KUNING</Slab>
  </Beat>;
};

const Beats: React.FC = () => <><Hook /><Water /><Buckle /><Rooms /><Long /><Cta /></>;

const sfx: Sfx[] = [
  ['m2903', 17, 0.91, 0.3], ['m2358', T(4.2), 0.03, 0.26], ['m1490', T(4.66) + 2, 0.71, 0.26],
  ['m2350', T(5.74), 0.46, 0.2], ['m1489', G[2], 0.71, 0.24],
  ['m2358', T(20.36), 0.03, 0.24], ['m3005', T(21.66), 0.03, 0.2],
  ['m1490', G[6], 0.71, 0.26], ['m2568', T(9.1), 0, 0.34], ['m2585', T(11.4), 0, 0.36], ['m2364', T(11.4), 0.01, 0.26],
  ...ROOMS.map(([a], i): Sfx => ['m2358', a + 1, 0.03, 0.26 + i * 0.015]), ['m1490', G[9], 0.71, 0.2], ['m1490', G[17], 0.71, 0.2],
  ['m1492', G[19] + 27, 1.08, 0.24], ['m2903', G[19] + 47, 0.91, 0.26],
  ['m2364', T(41.1), 0.01, 0.28], ['m1489', T(43.22), 0.71, 0.24],
  ['m1489', T(48.1), 0.71, 0.24], ['m2350', T(48.46) + 12, 0.46, 0.18],
  ['m2356', T(52.18), 0.05, 0.26], ['m1490', G[23], 0.71, 0.24], ['ding', T(55.8), 0.15, 0.18],
];

export const video: VideoDef = {id: 'sling-bag-cordura', edit, shots, Beats, sfx, capY, capSize: 58};
