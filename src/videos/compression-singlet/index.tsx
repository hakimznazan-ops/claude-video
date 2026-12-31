import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Beat, C, Sfx, Singlet, Slab, Tee, VideoDef, abs, ease, font, shadow, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);


/** 1. Hook: perut "menonjol" keluar, kemudian ditarik masuk. */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const a = T(60.36), b = T(60.98) - 1;
  const w = f < a ? 100 : f < a + 7 ? ease(f, a, a + 5, 100, 125) : ease(f, a + 9, b, 125, 66);
  return <Beat from={0} to={T(60.98)}>
    <Slab at={-6} x={70} y={800} bg={C.paper} fg={C.ink} size={92}>NAK SOROK</Slab>
    <Slab at={T(59.98)} x={70} y={930} bg={C.yellow} fg={C.ink} size={150} wdth={w} rot={-2}>PERUT?</Slab>
  </Beat>;
};

/** 2. Mampat: anak panah menolak dari dua sisi, huruf ikut terhimpit. */
const Squeeze: React.FC = () => {
  const f = useCurrentFrame(), at = T(13.56), hit = T(13.8);
  const push = ease(f, hit, hit + 14);
  const nudge = Math.sin(Math.max(0, f - hit - 14) / 3.2) * 10;
  const Arrow = ({flip}: {flip?: boolean}) => {
    const x = interpolate(ease(f, at, at + 8), [0, 1], [-260, 0]) + push * 46 + nudge;
    return <svg width={170} height={150} viewBox="0 0 170 150" style={{position: 'absolute', top: 930, [flip ? 'right' : 'left']: flip ? 150 : 70, transform: `${flip ? 'scaleX(-1) ' : ''}translateX(${x}px)`, filter: 'drop-shadow(0 8px 14px rgba(30,8,16,.35))'}}>
      <path d="M8 52 H88 V14 L162 75 L88 136 V98 H8 Z" fill={C.yellow} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" /></svg>;
  };
  return <Beat from={at} to={T(16.2)}><Arrow /><Arrow flip />
    <div style={abs(70, 1120, {width: 860, display: 'flex', justifyContent: 'center'})}>
      <div style={{...font(104, 125 - 60 * push, 900), background: C.paper, color: C.maroon, padding: '14px 26px 10px', borderRadius: 14, boxShadow: shadow}}>MAMPAT</div></div>
  </Beat>;
};

/** 3. Kad ukuran: angka naik, cop size M. */
const Size: React.FC = () => {
  const f = useCurrentFrame(), a = T(7.5), b = T(8.18), c = T(9.18);
  const p = usePop(a), m = usePop(c, 11, 260);
  const Row = ({at, l, v, u}: {at: number; l: string; v: number; u: string}) => {
    const k = ease(f, at, at + 14);
    return <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', width: 400, opacity: k}}>
      <span style={{...font(40, 90, 600), color: C.maroon}}>{l}</span>
      <span style={{...font(92, 80, 900), color: C.ink, fontVariantNumeric: 'tabular-nums'}}>{Math.round(v * (0.7 + 0.3 * k))}<span style={font(38, 90, 700)}> {u}</span></span></div>;
  };
  return <Beat from={a} to={T(11.25)}>
    <div style={abs(70, 940, {background: C.paper, borderRadius: 24, padding: '26px 34px 22px', boxShadow: shadow, transform: `translateX(${(1 - p) * -520}px)`})}>
      <Row at={a} l="Tinggi" v={165} u="cm" />
      <div style={{height: 3, background: C.ink, opacity: 0.12, margin: '12px 0'}} />
      <Row at={b} l="Berat" v={60} u="kg" /></div>
    {f >= c && <div style={abs(610, 920, {width: 260, height: 260, borderRadius: 130, background: C.yellow, border: `9px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: C.ink, boxShadow: shadow, transform: `rotate(-8deg) scale(${interpolate(m, [0, 1], [2.1, 1])})`, opacity: Math.min(1, m * 2)})}>
      <span style={font(36, 100, 700)}>Size</span><span style={font(158, 115, 900)}>M</span></div>}
  </Beat>;
};

/** 4. Dua lapisan: inner masuk dulu, baju luar menutup. */
const Layer: React.FC = () => {
  const f = useCurrentFrame(), a = T(17.3), b = T(19.7), c = T(21.5);
  const p = usePop(a), q = usePop(b), k = usePop(c);
  const Tag = ({x, on, t, s}: {x: number; on: number; t: string; s: string}) => <div style={{opacity: on, transform: `translateY(${(1 - on) * 30}px)`, display: 'flex', flexDirection: 'column', gap: 8, marginLeft: x, background: C.paper, borderRadius: 20, padding: '24px 30px 20px', boxShadow: shadow}}>
    <span style={{...font(38, 95, 600), color: C.maroon}}>{s}</span>
    <span style={{...font(72, 90, 900), color: C.ink}}>{t}</span></div>;
  return <Beat from={a} to={T(21.97)}>
    <div style={abs(70, 930, {width: 270, height: 270, borderRadius: 24, background: C.yellow, boxShadow: shadow, transform: `scale(${p})`, transformOrigin: 'left center', overflow: 'hidden'})}>
      <Singlet w={210} fill="#fff" stroke={C.ink} style={{position: 'absolute', left: 30, top: 30}} />
      {f >= b && <Tee w={250} fill={C.maroon} stroke={C.ink} style={{position: 'absolute', left: 10, top: 12, transform: `translateY(${(1 - q) * -290}px)`}} />}
    </div>
    <div style={abs(364, 990)}>{f < b ? <Tag x={0} on={Math.min(1, p)} s="Lapisan dalam" t="INNER" /> : f < c ? <Tag x={0} on={Math.min(1, q)} s="Lapisan luar" t="BAJU BIASA" /> : <Tag x={0} on={Math.min(1, k)} s="Hasilnya" t="KEMAS" />}</div>
  </Beat>;
};

/** 5. Dua pilihan. */
const Pick: React.FC = () => {
  const f = useCurrentFrame(), a = T(25.3), b = T(26.05);
  const p = usePop(a), q = usePop(b);
  const card = (x: number, k: number, on: boolean, el: React.ReactNode, t: string) => <div style={abs(x, 860, {width: 400, height: 380, borderRadius: 28, background: on ? C.yellow : C.paper, boxShadow: shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `translateY(${(1 - k) * 160}px) scale(${on ? 1.03 : 0.97})`, opacity: Math.min(1, k * 1.6)})}>{el}<span style={{...font(58, 100, 900), color: C.ink}}>{t}</span></div>;
  return <Beat from={a} to={T(26.9)}>
    {card(70, p, f < b, <Tee w={230} fill="#fff" stroke={C.ink} />, 'T-SHIRT')}
    {f >= b && card(500, q, true, <Singlet w={230} fill="#fff" stroke={C.ink} />, 'SINGLET')}
  </Beat>;
};

/** 6. Keburukan singlet: garisan tembus baju; 7. dua penyelesaian. */
const Con: React.FC = () => {
  const f = useCurrentFrame(), a = T(33.54), show = T(35.96), j = T(37.38), t = T(39.26);
  const p = usePop(a), s = ease(f, show, show + 12), light = ease(f, t, t + 8);
  const pulse = 0.65 + 0.35 * Math.sin(f / 4);
  return <Beat from={a} to={T(40.4)}>
    <Slab at={a} x={70} y={800} bg={C.red} fg="#fff" size={62} wdth={90}>KEBURUKAN SINGLET</Slab>
    <div style={abs(70, 910, {width: 340, height: 330, borderRadius: 28, background: C.paper, boxShadow: shadow, transform: `scale(${p})`, transformOrigin: 'left top'})}>
      <Tee w={300} fill={light > 0.5 ? '#FFE9A8' : '#D9B9C1'} stroke={C.ink} style={{position: 'absolute', left: 20, top: 15}} />
      <Singlet w={215} fill={`rgba(255,255,255,${0.55 * s})`} stroke={C.red} sw={6} dash="12 8" style={{position: 'absolute', left: 62, top: 72, opacity: s * pulse}} /></div>
    <Slab at={show} x={440} y={930} bg={C.paper} fg={C.ink} size={50} wdth={90}>Nampak line!</Slab>
    <Slab at={j} x={440} y={1030} bg={C.yellow} fg={C.ink} size={50} wdth={90}>Baju jarang</Slab>
    <Slab at={t} x={440} y={1130} bg={C.yellow} fg={C.ink} size={50} wdth={90}>Warna terang</Slab>
  </Beat>;
};
const Fix: React.FC = () => {
  const f = useCurrentFrame(), a = T(42.3), h = T(42.95), b = T(48.3);
  const p = usePop(a), q = usePop(b), dark = ease(f, h, h + 6);
  const mix = Math.round(255 - 228 * dark);
  const row = (y: number, k: number, el: React.ReactNode, n: string, t: string) => <div style={abs(70, y, {width: 640, height: 190, borderRadius: 28, background: C.paper, boxShadow: shadow, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', boxSizing: 'border-box', transform: `translateX(${(1 - k) * -720}px)`})}>{el}
    <div style={{display: 'flex', flexDirection: 'column', gap: 8}}><span style={{...font(36, 95, 600), color: C.maroon}}>{n}</span><span style={{...font(64, 88, 900), color: C.ink}}>{t}</span></div></div>;
  return <Beat from={a} to={T(49.17)}>
    {row(840, p, <Singlet w={150} fill={`rgb(${mix},${mix},${mix})`} stroke={C.ink} />, 'Pakai singlet', 'WARNA HITAM')}
    {f >= b && row(1050, q, <Tee w={150} fill={C.yellow} stroke={C.ink} />, 'Atau ambil', 'T-SHIRT')}
  </Beat>;
};

/** 8. Viewfinder OOTD. */
const Ootd: React.FC = () => {
  const f = useCurrentFrame(), a = T(57.6), snap = T(58.46);
  const k = ease(f, a, a + 10), s = 40 * (1 - k);
  const corner = (r: number, st: React.CSSProperties) => <svg key={r} width={90} height={90} style={{position: 'absolute', ...st, transform: `rotate(${r}deg)`}}><path d="M6 84 V6 H84" fill="none" stroke="#fff" strokeWidth={10} /></svg>;
  return <Beat from={a} to={T(59.1) + 10}>
    <div style={{position: 'absolute', left: 70 - s, right: 150 - s, top: 760 - s, bottom: 700 - s, opacity: k, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.5))'}}>
      {corner(0, {left: 0, top: 0})}{corner(90, {right: 0, top: 0})}{corner(180, {right: 0, bottom: 0})}{corner(270, {left: 0, bottom: 0})}</div>
    <Slab at={snap} x={120} y={1090} bg={C.yellow} fg={C.ink} size={96} wdth={115} rot={-3}>OOTD</Slab>
  </Beat>;
};
const Flash: React.FC = () => <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: interpolate(useCurrentFrame() - T(58.46), [-1, 0, 7], [0, 0.55, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />;

/** 9. CTA: harga + beg kuning. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(62.78), pr = T(63.3), bag = T(64.04);
  const p = usePop(pr, 11, 240), q = usePop(bag, 9, 200);
  const hop = f > bag + 14 ? Math.abs(Math.sin((f - bag - 14) / 6)) * -22 : 0;
  return <Beat from={a} to={99999}>
    <Slab at={a} x={70} y={810} bg={C.paper} fg={C.ink} size={56} wdth={95}>Tak sampai</Slab>
    {f >= pr && <div style={abs(70, 895, {...font(210, 92, 900), background: C.yellow, color: C.ink, padding: '26px 34px 14px', borderRadius: 24, boxShadow: shadow, transform: `scale(${interpolate(p, [0, 1], [1.7, 1])}) rotate(${-3 * p}deg)`, opacity: Math.min(1, p * 2), transformOrigin: 'left center'})}>RM15</div>}
    {f >= pr + 6 && <div style={abs(70, 1190, {...font(38, 92, 700), background: C.ink, color: C.paper, padding: '12px 18px 10px', borderRadius: 12, opacity: ease(f, pr + 6, pr + 14)})}>Ikut promosi semasa, harga boleh berubah</div>}
    {f >= bag && <svg width={210} height={230} viewBox="0 0 210 230" style={abs(715, 930, {transform: `translateY(${hop}px) scale(${q})`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 12px 18px rgba(30,8,16,.4))'})}>
      <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M24 74 H186 L200 218 H10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={C.ink} strokeWidth={11} strokeLinecap="round" /></svg>}
  </Beat>;
};

const Beats: React.FC = () => <><Hook /><Squeeze /><Size /><Layer /><Pick /><Con /><Fix /><Ootd /><Cta /><Flash /></>;

const sfx: Sfx[] = [
  ['m2903', T(59.98), 0.91, 0.32], ['m2358', T(60.36), 0.03, 0.3],
  ['m1490', T(11.58), 0.71, 0.3], ['m1489', T(13.8), 0.71, 0.36], ['m1485', T(14.2), 0.14, 0.16],
  ['m1490', T(7.5), 0.71, 0.24], ['m2568', T(7.7), 0, 0.3], ['m2568', T(8.5), 0, 0.3], ['m2364', T(9.24), 0.01, 0.34],
  ['m2358', T(17.3), 0.03, 0.28], ['m1489', T(19.8), 0.71, 0.32], ['m1120', T(21.5), 0.1, 0.5],
  ['m3005', T(25.3), 0.03, 0.28], ['m3005', T(26.05), 0.03, 0.3],
  ['m1485', T(33.54), 0.14, 0.22], ['m2356', T(35.96), 0.05, 0.26], ['m2568', T(37.38), 0, 0.32], ['m2568', T(39.26), 0, 0.32],
  ['m1490', T(42.3), 0.71, 0.26], ['m2585', T(42.95), 0, 0.26], ['m1490', T(48.3), 0.71, 0.26],
  ['m1492', T(52.45), 1.08, 0.26], ['m2350', T(52.7), 0.46, 0.2],
  ['m1430', T(58.46), 0.14, 0.4],
  ['m3005', T(62.78), 0.03, 0.28], ['m2903', T(63.35), 0.91, 0.3], ['m2358', T(64.04), 0.03, 0.32], ['ding', T(66.26), 0.15, 0.2],
];

export const video: VideoDef = {id: 'compression-singlet', edit, Beats, sfx, zoom: [1.05, 1, 1, 1.07, 1, 1.09, 1, 1.05, 1, 1.06, 1.07, 1, 1.06, 1.12, 1.03, 1]};
