import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Beat, C, Sfx, Slab, VideoDef, abs, ease, font, shadow, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
const seg = (i: number) => edit.segs[i].from_;
// Produk hampir sentiasa di tengah, jadi grafik duduk di lajur kiri (x 70+) atau kanan (hingga x 930).

const Chopper: React.FC<{w: number; broken?: number; style?: React.CSSProperties}> = ({w, broken = 0, style}) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 100 140" style={{overflow: 'visible', ...style}}>
    <path d="M22 72 H78 L74 134 H26 Z" fill="#DCEBEE" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M50 74 V122 M50 118 L34 108 M50 118 L66 108" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <g transform={`rotate(${broken * 13} 78 72) translate(0 ${-broken * 5})`}>
      <path d="M20 72 C20 40 28 18 34 14 H66 C72 18 80 40 80 72 Z" fill="#fff" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M32 15 C36 4 64 4 68 15 Z" fill={C.maroon} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      {broken > 0 && <path d="M46 16 L56 32 L42 44 L55 58 L47 72" fill="none" stroke={C.red} strokeWidth={5} strokeLinejoin="round" opacity={broken} />}
    </g>
  </svg>
);

/** 1. Hook: chopper lama retak tepat pada "rosak". */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), hit = T(30.9), k = ease(f, hit, hit + 5);
  const shake = f >= hit ? Math.sin(f * 2.4) * 9 * ease(f, hit, hit + 14, 1, 0) : 0;
  return <Beat from={0} to={T(31.68)}>
    <Slab at={-8} x={645} y={770} bg={C.paper} fg={C.ink} size={56} wdth={82}>CHOPPER</Slab>
    <Slab at={-6} x={645} y={862} bg={C.red} fg="#fff" size={64} wdth={82} rot={-3}>ROSAK?</Slab>
    <div style={abs(645, 990, {width: 280, height: 300, borderRadius: 28, background: C.paper, boxShadow: shadow, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${shake}px)`})}>
      <Chopper w={180} broken={k} /></div>
  </Beat>;
};

/** 2. Jimat ruang: ruang dapur yang dimakan mengecut kepada tapak kecil. */
const Space: React.FC = () => {
  const f = useCurrentFrame(), a = T(32.1), b = T(32.52), p = usePop(a), k = ease(f, b, b + 9);
  const w = interpolate(k, [0, 1], [216, 92]);
  return <Beat from={a} to={seg(2)}>
    <div style={abs(675, 900, {width: 255, height: 380, borderRadius: 28, background: C.paper, boxShadow: shadow, transform: `scale(${p})`, transformOrigin: 'right center'})}>
      <div style={abs(127 - w / 2, 262 - w * 1.1, {width: w, height: w * 1.1, borderRadius: 14, border: `6px dashed ${k > 0.5 ? C.ink : C.red}`, background: k > 0.5 ? C.yellow : '#F6D3CC', boxSizing: 'border-box'})} />
      <Chopper w={62} style={{position: 'absolute', left: 96, top: 172, opacity: k}} />
      <div style={abs(18, 262, {width: 219, height: 12, borderRadius: 6, background: C.ink})} />
      <div style={abs(0, 296, {width: 255, textAlign: 'center', ...font(50, 82, 900), color: C.ink})}>{k > 0.5 ? 'KECIL JE' : 'RUANG'}</div>
    </div>
  </Beat>;
};

/** 3. Tak ada manual: buku manual dipangkah. */
const Manual: React.FC = () => {
  const f = useCurrentFrame(), a = T(7.55), x = T(8.1), p = usePop(a), k = ease(f, x, x + 6);
  return <Beat from={a} to={seg(4)}>
    <div style={abs(770, 960, {width: 160, height: 215, transform: `scale(${p}) rotate(${6 - 6 * k}deg)`, transformOrigin: 'right bottom'})}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '8px 18px 18px 8px', background: C.paper, borderLeft: `16px solid ${C.maroon}`, boxShadow: shadow, boxSizing: 'border-box', padding: '26px 14px'}}>
        <div style={{...font(29, 70, 900), color: C.ink}}>MANUAL</div>
        {[1, 0.8, 0.95, 0.6].map((w, i) => <div key={i} style={{height: 8, width: `${w * 100}%`, background: C.ink, opacity: 0.22, marginTop: 16, borderRadius: 4}} />)}</div>
      <svg width={200} height={240} style={{position: 'absolute', left: -20, top: -12}}><path d="M20 20 L180 220 M180 20 L20 220" stroke={C.red} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={k > 0 ? 1 : 0} /></svg>
    </div>
  </Beat>;
};

/** 4. Parcel -> plug -> siap: tiga langkah menegak di kiri. */
const Steps: React.FC = () => {
  const f = useCurrentFrame(), at = [T(9.9), T(10.55), T(11.2)], ps = [usePop(at[0]), usePop(at[1]), usePop(at[2])];
  const st = {fill: 'none', stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'} as const;
  const icon = [
    <><path d="M10 28 L40 14 L70 28 V62 L40 76 L10 62 Z" {...st} fill={C.yellow} /><path d="M10 28 L40 42 L70 28 M40 42 V76" {...st} /></>,
    <><path d="M22 34 H58 V48 A18 18 0 0 1 22 48 Z" {...st} fill={C.yellow} /><path d="M31 34 V16 M49 34 V16 M40 66 V78" {...st} /></>,
    <><circle cx={40} cy={44} r={30} {...st} fill={C.yellow} /><path d="M26 45 L37 56 L56 33" {...st} strokeWidth={8} /></>,
  ];
  return <Beat from={at[0]} to={seg(5)}>
    {['PARCEL', 'CUCUK', 'SIAP'].map((t, i) => f >= at[i] && <div key={t} style={abs(70, 790 + i * 168, {width: 200, height: 152, borderRadius: 24, background: C.paper, boxShadow: shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, transform: `translateX(${(1 - ps[i]) * -280}px)`})}>
      <svg width={84} height={84} viewBox="0 0 80 84">{icon[i]}</svg><span style={{...font(38, 88, 900), color: C.ink}}>{t}</span></div>)}
  </Beat>;
};

/** 5. Lasak: perisai kena hentam tapi tak pecah. */
const Tough: React.FC = () => {
  const f = useCurrentFrame(), a = T(13.38), hits = [T(13.62), T(13.94)], p = usePop(a);
  const last = hits.filter((h) => f >= h).pop();
  const j = last === undefined ? 0 : ease(f, last, last + 8, 1, 0);
  return <Beat from={a} to={seg(6)}>
    <div style={abs(660, 900, {transform: `translateX(${j * 22}px) rotate(${j * 5}deg) scale(${p})`, transformOrigin: 'center'})}>
      <svg width={270} height={310} viewBox="0 0 180 207" style={{overflow: 'visible', filter: 'drop-shadow(0 12px 18px rgba(30,8,16,.4))'}}>
        <path d="M90 6 L172 34 V98 C172 150 132 184 90 201 C48 184 8 150 8 98 V34 Z" fill={C.yellow} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <g stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={j}><path d="M-10 60 L-30 48 M-12 88 H-36 M-10 116 L-30 128" /></g></svg>
      <div style={abs(0, 86, {width: 270, textAlign: 'center', ...font(48, 90, 700), color: C.ink})}>TAHAN</div>
      <div style={abs(0, 136, {width: 270, textAlign: 'center', ...font(58, 82, 900), color: C.ink})}>LASAK</div></div>
  </Beat>;
};

/** 6. Puas hati: lima bintang menyala satu persatu. */
const Star: React.FC<{at: number}> = ({at}) => {
  const p = usePop(at, 10, 260);
  return <svg width={92} height={92} viewBox="0 0 100 100" style={{transform: `scale(${p}) rotate(${(1 - p) * -60}deg)`}}><path d="M50 6 L63 36 L96 39 L71 61 L79 94 L50 76 L21 94 L29 61 L4 39 L37 36 Z" fill={C.yellow} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" /></svg>;
};
const Stars: React.FC = () => <Beat from={T(15.3)} to={seg(7)}>
  <div style={abs(70, 1205, {width: 860, display: 'flex', justifyContent: 'center', gap: 10})}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} at={T(15.3) + i * 3} />)}</div></Beat>;

/** 7. Harga rendah, kualiti naik sampai atas. */
const Bars: React.FC = () => {
  const f = useCurrentFrame(), a = T(16.8), q = T(18.2), top = T(19.08), p = usePop(a);
  const h1 = ease(f, a, a + 10, 0, 74), h2 = ease(f, q, q + 12, 0, 215) + ease(f, top, top + 7, 0, 105);
  const bar = (x: number, h: number, c: string, t: string) => <>
    <div style={abs(x, 390 - h, {width: 104, height: h, background: c, borderRadius: '12px 12px 0 0'})} />
    <div style={abs(x - 13, 404, {width: 130, textAlign: 'center', ...font(29, 78, 900), color: C.ink})}>{t}</div></>;
  return <Beat from={a} to={seg(9)}>
    <div style={abs(70, 820, {width: 290, height: 460, borderRadius: 28, background: C.paper, boxShadow: shadow, transform: `translateX(${(1 - p) * -380}px)`})}>
      {bar(28, h1, C.maroon, 'HARGA')}{bar(158, h2, C.yellow, 'KUALITI')}
      <div style={abs(20, 390, {width: 250, height: 6, borderRadius: 3, background: C.ink})} />
      {f >= top && <div style={abs(24, 60, {...font(40, 80, 900), background: C.ink, color: C.yellow, padding: '10px 12px 7px', borderRadius: 10, opacity: ease(f, top, top + 4)})}>ON TOP</div>}</div>
  </Beat>;
};

/** 8. Nama produk, kemudian tag harga berayun. */
const Name: React.FC = () => <Beat from={T(2.08)} to={T(3.54)}>
  <Slab at={T(2.08)} x={680} y={960} bg={C.paper} fg={C.ink} size={39} wdth={76}>Mini chopper</Slab>
  <Slab at={T(2.4)} x={680} y={1030} bg={C.yellow} fg={C.ink} size={66} wdth={82}>SIMMO</Slab></Beat>;
const Tag: React.FC = () => {
  const f = useCurrentFrame(), a = T(3.6), p = usePop(a), t = f - a;
  return <Beat from={a} to={T(4.95)}>
    <div style={abs(690, 900, {transform: `scale(${p}) rotate(${Math.sin(t / 4) * 14 * Math.exp(-t / 22)}deg)`, transformOrigin: '50% 20px', filter: 'drop-shadow(0 12px 18px rgba(30,8,16,.4))'})}>
      <svg width={240} height={290} viewBox="0 0 240 290"><path d="M78 6 H162 L232 74 V262 A22 22 0 0 1 210 284 H30 A22 22 0 0 1 8 262 V74 Z" fill={C.yellow} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" /><circle cx={120} cy={48} r={15} fill={C.ink} /></svg>
      <div style={abs(0, 100, {width: 240, textAlign: 'center', ...font(46, 85, 700), color: C.ink})}>TAK</div>
      <div style={abs(0, 152, {width: 240, textAlign: 'center', ...font(64, 76, 900), color: C.ink})}>MAHAL</div></div>
  </Beat>;
};

/** 9. CTA beg kuning, kekal sampai habis. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(5.18), p = usePop(a, 9, 200);
  const hop = f > a + 14 ? Math.abs(Math.sin((f - a - 14) / 6)) * -20 : 0;
  return <Beat from={a} to={99999}>
    <svg width={200} height={219} viewBox="0 0 210 230" style={abs(712, 925, {transform: `translateY(${hop}px) scale(${p})`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 12px 18px rgba(30,8,16,.4))'})}>
      <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M24 74 H186 L200 218 H10 Z" fill={C.yellow} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={C.ink} strokeWidth={11} strokeLinecap="round" /></svg>
    <Slab at={a + 3} x={690} y={1160} bg={C.ink} fg={C.yellow} size={39} wdth={78}>BEG KUNING</Slab>
  </Beat>;
};
const Note: React.FC = () => <Beat from={T(3.6)} to={99999}>
  <div style={abs(70, 1262, {width: 860, display: 'flex', justifyContent: 'center'})}><span style={{...font(32, 92, 700), background: C.ink, color: C.paper, padding: '11px 18px 9px', borderRadius: 12, opacity: ease(useCurrentFrame(), T(3.6), T(3.6) + 8)}}>Ikut promosi semasa, harga boleh berubah</span></div></Beat>;

const Beats: React.FC = () => <><Hook /><Space /><Manual /><Steps /><Tough /><Stars /><Bars /><Name /><Tag /><Cta /><Note /></>;

const sfx: Sfx[] = [
  ['m2358', 1, 0.03, 0.3], ['m2903', T(30.9), 0.91, 0.34], ['m1489', T(32.52), 0.71, 0.32], ['m2364', T(32.8), 0.01, 0.28],
  ['m1490', seg(2), 0.71, 0.26], ['m2585', T(6.6), 0, 0.24],
  ['m3005', T(7.55), 0.03, 0.26], ['m1490', T(8.1), 0.71, 0.28],
  ['m1485', T(9.9), 0.14, 0.2], ['m2585', T(10.55), 0, 0.28], ['m2356', T(11.2), 0.05, 0.22],
  ['m2358', T(13.38), 0.03, 0.24], ['m1485', T(13.62), 0.14, 0.26], ['m1485', T(13.94), 0.14, 0.3],
  ...[0, 1, 2, 3, 4].map((i): Sfx => ['m2568', T(15.3) + i * 3, 0, 0.24]), ['m2350', T(15.3) + 14, 0.46, 0.2],
  ['m2358', T(16.8), 0.03, 0.26], ['m1489', T(18.35), 0.71, 0.32], ['m2903', T(19.08), 0.91, 0.26],
  ['m1492', seg(9), 1.08, 0.24], ['m3005', T(2.4), 0.03, 0.26], ['m2364', T(3.6), 0.01, 0.28],
  ['m2358', T(5.18), 0.03, 0.32], ['ding', T(33.88), 0.15, 0.2],
];

export const video: VideoDef = {id: 'mini-chopper', edit, Beats, sfx, flip: true, zoom: [1.04, 1, 1, 1.03, 1, 1.04, 1, 1, 1.04, 1.03, 1, 1.04]};
