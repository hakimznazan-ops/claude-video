import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Beat, SAFE, Sfx, VideoDef, abs, ease, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
const G = '#FFD27A', CREAM = '#FFF7E8', INK = '#14110F';
const GLOW = '0 0 16px rgba(255,210,122,.55), 0 0 4px rgba(0,0,0,.55), 0 4px 12px rgba(0,0,0,.65)';
const WGLOW = '0 0 14px rgba(255,255,255,.4), 0 0 4px rgba(0,0,0,.6), 0 4px 12px rgba(0,0,0,.7)';
const drop = 'drop-shadow(0 0 12px rgba(255,210,122,.45)) drop-shadow(0 6px 12px rgba(0,0,0,.5))';
const mont = (size: number, w = 800): React.CSSProperties => ({fontFamily: 'Montserrat', fontSize: size, fontWeight: w, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: '-0.01em'});
/** Lajur kosong di kanan (langsir), rata tengah. */
const COL: React.CSSProperties = {position: 'absolute', left: 650, width: 280, display: 'flex', flexDirection: 'column', alignItems: 'center'};
const Txt: React.FC<{size: number; gold?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({size, gold, children, style}) =>
  <div style={{...mont(size), color: gold ? G : '#fff', textShadow: gold ? GLOW : WGLOW, ...style}}>{children}</div>;

/** Sepasang baju melayu kecil: baju, samping songket, seluar. */
const Baju: React.FC<{w: number; c: string; s?: string}> = ({w, c, s = INK}) => <svg width={w} height={w * 1.82} viewBox="0 0 104 190" style={{display: 'block'}}>
  <g stroke={CREAM} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M30 128 H74 L72 184 H55 L52 144 L49 184 H32 Z" fill={c} />
    <path d="M40 9 Q52 15 64 9 L80 17 L99 80 L86 85 L76 54 V92 H28 V54 L18 85 L5 80 L24 17 Z" fill={c} />
    <path d="M27 84 H77 L80 138 H24 Z" fill={s} /></g>
  <path d="M25 130 L31 120 L37 130 L43 120 L49 130 L55 120 L61 130 L67 120 L73 130 L79 122" fill="none" stroke={G} strokeWidth={3.5} />
  <path d="M52 15 V46" stroke={CREAM} strokeWidth={2} /><g fill={CREAM}><circle cx={52} cy={22} r={2.8} /><circle cx={52} cy={32} r={2.8} /><circle cx={52} cy={42} r={2.8} /></g>
</svg>;
const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const p = usePop(at, 13, 220);
  return <div style={{opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 34}px) scale(${0.6 + 0.4 * p})`, transformOrigin: '50% 100%', ...style}}>{children}</div>;
};

/** 1. Anak ramai: lima beradik lima warna; sebaik gambar sedondon keluar, semua bertukar sama. */
const PA = T(2.04), PB = T(3.2);
const KID = [['#C0483A', 92], ['#2F7D6B', 110], ['#3E5FA8', 84], ['#D9A13B', 116], ['#8A4A8F', 100]] as const;
const Kids: React.FC = () => {
  const f = useCurrentFrame();
  return <Beat from={0} to={PB}><div style={abs(70, 262, {width: 860, height: 215, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', filter: drop})}>
    {KID.map(([c, w], i) => { const at = PA + 8 + i * 2, hop = interpolate(f - at, [0, 4, 9], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return <Pop key={i} at={-4 + i * 4}><div style={{transform: `translateY(${hop * -16}px) scaleX(${1 - hop * 0.5})`}}><Baju w={w} c={f >= at + 3 ? INK : c} /></div></Pop>; })}</div></Beat>;
};

/** 2. Gambar sedondon: kad border putih di tengah, di bawah dagu (muka paling rendah y 744), footage terus jalan. */
const Photo: React.FC = () => {
  const f = useCurrentFrame(), p = usePop(PA, 15, 190), out = ease(f, PB - 6, PB);
  if (f < PA || f >= PB) return null;
  const sh = interpolate(f - PA, [7, 21], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={abs(236, 786, {width: 528, height: 524, boxSizing: 'border-box', background: '#fff', padding: 15, borderRadius: 26, opacity: Math.min(1, p * 3) * (1 - out), transform: `translateY(${(1 - p) * 160 + out * 60}px) scale(${(0.35 + 0.65 * p) * (1 - 0.3 * out)}) rotate(${(1 - p) * -22 - 2.5 + (f - PA) * 0.08}deg)`, boxShadow: '0 0 40px rgba(255,210,122,.55), 0 18px 40px rgba(0,0,0,.55)'})}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden'}}>
      <Img src={staticFile('media/baju-melayu/sedondon.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + (f - PA) * 0.0018})`}} />
      <div style={{position: 'absolute', top: '-20%', left: `${sh}%`, width: '22%', height: '140%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)', transform: 'rotate(18deg)'}} /></div></div>;
};

/** Cahaya emas berputar di belakang orang. */
const Rays: React.FC<{from: number; to: number; x: number; y: number; o?: number}> = ({from, to, x, y, o = 0.5}) => {
  const f = useCurrentFrame(); if (f < from || f >= to) return null;
  const m = 'radial-gradient(circle, #000 12%, transparent 66%)';
  return <div style={abs(x - 1100, y - 1100, {width: 2200, height: 2200, opacity: o * ease(f, from, from + 7) * ease(f, to - 6, to, 1, 0), background: `repeating-conic-gradient(from ${(f - from) * 0.9}deg, rgba(255,205,110,.95) 0 9deg, rgba(255,205,110,0) 13deg 20deg, rgba(255,205,110,.95) 24deg)`, maskImage: m, WebkitMaskImage: m, mixBlendMode: 'screen'})} />;
};
/** Sapuan cahaya di belakang orang pada potongan besar. */
const Sweep: React.FC<{at: number}> = ({at}) => {
  const t = useCurrentFrame() - at; if (t < -3 || t > 11) return null;
  return <div style={{position: 'absolute', top: -200, height: 2400, width: 620, left: interpolate(t, [-3, 11], [-700, 1200]), transform: 'rotate(14deg)', background: 'linear-gradient(90deg, transparent, rgba(255,190,90,.75), rgba(255,240,205,.9), rgba(255,190,90,.75), transparent)', mixBlendMode: 'screen'}} />;
};
/** Ketupat bergantung, berayun, di belakang kepala. */
const Ketupat: React.FC<{x: number; l: number; s: number; at: number}> = ({x, l, s, at}) => {
  const f = useCurrentFrame(), p = usePop(at, 10, 120);
  return <div style={abs(x, 0, {transformOrigin: '50% 0', transform: `translateY(${(1 - p) * -(l + s * 1.6)}px) rotate(${Math.sin((f - at) / 7 + x) * 5}deg)`, filter: drop})}>
    <svg width={s} height={l + s * 1.6} viewBox={`0 0 ${s} ${l + s * 1.6}`}><path d={`M${s / 2} 0 V${l}`} stroke={G} strokeWidth={4} />
      <g transform={`translate(${s / 2} ${l + s / 2}) scale(${s / 142}) rotate(45)`}><rect x={-50} y={-50} width={100} height={100} rx={8} fill="#5E8C3A" stroke={CREAM} strokeWidth={4} />
        {Array.from({length: 16}, (_, i) => { const c = i % 4, r = Math.floor(i / 4); return <rect key={i} x={-46 + c * 23.5} y={-46 + r * 23.5} width={21} height={21} rx={3} fill={(c + r) % 2 ? '#C9DE7E' : '#7FAE4A'} />; })}</g>
      <path d={`M${s * 0.42} ${l + s} L${s * 0.3} ${l + s * 1.5} M${s / 2} ${l + s} V${l + s * 1.58} M${s * 0.58} ${l + s} L${s * 0.7} ${l + s * 1.5}`} stroke="#C9DE7E" strokeWidth={5} strokeLinecap="round" /></svg></div>;
};

/** 3. Takut mahal: tag harga berayun, harga jadi tanda soal yang makin besar. */
const Price: React.FC = () => {
  const f = useCurrentFrame(), a = PB, p = usePop(a), up = ease(f, a + 6, T(3.95));
  return <Beat from={a} to={T(4.96)}>
    <div style={abs(700, 262, {width: 230, transformOrigin: '50% 0', transform: `rotate(${Math.sin((f - a) / 4.5) * 7 * p}deg) translateY(${(1 - p) * -300}px)`, filter: drop})}>
      <svg width={230} height={330} viewBox="0 0 230 330"><path d="M115 0 V74" stroke={CREAM} strokeWidth={4} /><path d="M60 50 H170 L212 100 V300 Q212 318 194 318 H36 Q18 318 18 300 V100 Z" fill={CREAM} /><circle cx={115} cy={84} r={13} fill={INK} />
<path transform={`translate(115 ${262 + 30 * (1 - up) + Math.sin(f / 3) * 4})`} d="M0 -26 L32 8 H13 V40 H-13 V8 H-32 Z" fill="#D8402C" /></svg>
      <div style={{position: 'absolute', top: 118, width: '100%', textAlign: 'center', color: INK}}><div style={mont(34, 700)}>RM</div><div style={{...mont(72, 900), marginTop: 4, transform: `scale(${0.8 + 0.3 * up})`}}>???</div></div>
    </div></Beat>;
};

/** 4. Banyak warna. Warna ilustrasi sahaja. */
const WARNA = ['#1B1B1E', '#7B1F33', '#1F5B4A', '#27407C', '#C79A4B', '#B9A7C9', '#C46A4E', '#5B7F95', '#E8D9BC', '#6B4A33'];
const Warna: React.FC = () => <Beat from={T(6.2)} to={T(7.42)}><div style={{filter: drop}}>
  {WARNA.map((c, i) => { const r = Math.floor(i / 5), k = i % 5; return <Pop key={c} at={T(6.28) + k * 3 + r * 5} style={{position: 'absolute', left: [70, 180, 630, 734, 838][k], top: 264 + r * 196}}><Baju w={92} c={c} /></Pop>; })}</div>
</Beat>;

/** 5. Budak sampai orang tua: tangga saiz. */
const Saiz: React.FC = () => {
  const a = T(7.46), b = T(8.34), c = T(8.95), d = T(9.22);
  const It = ({at, w}: {at: number; w: number}) => <Pop at={at}><Baju w={w} c={INK} /></Pop>;
  return <Beat from={a} to={T(9.93)}>
    <div style={abs(678, 268, {width: 240, filter: drop})}><div style={{height: 196, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}><It at={b} w={48} /><It at={c} w={74} /><It at={d} w={106} /></div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14}}><Pop at={b}><Txt size={23} gold>BUDAK</Txt></Pop><Pop at={d}><Txt size={23} gold>DEWASA</Txt></Pop></div></div></Beat>;
};

/** 6. Fit: dua anak panah merapatkan potongan baju. */
const Fit: React.FC = () => {
  const f = useCurrentFrame(), a = T(9.98), hit = T(10.66), k = ease(f, hit - 3, hit + 7), p = usePop(a);
  const ar = (flip: boolean) => <svg width={54} height={50} viewBox="0 0 54 50" style={{transform: `${flip ? 'scaleX(-1) ' : ''}translateX(${k * 12 + Math.sin(f / 3) * 3}px)`}}><path d="M4 18 H28 V5 L50 25 L28 45 V32 H4 Z" fill={G} /></svg>;
  return <Beat from={a} to={T(11.06)}><div style={{...COL, top: 268, opacity: Math.min(1, p * 2), filter: drop}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 6}}>{ar(false)}<div style={{transform: `scaleX(${1.3 - 0.35 * k})`}}><Baju w={130} c={INK} /></div>{ar(true)}</div>
  </div></Beat>;
};

/** 7. Zip: kepala zip turun, gigi terbuka ikut. */
const Zip: React.FC<{a: number; hit: number; to: number; label: string}> = ({a, hit, to, label}) => {
  const f = useCurrentFrame(), p = usePop(a), y = ease(f, hit - 8, hit + 2, 0, 190), N = 15;
  return <Beat from={a} to={to}><div style={{...COL, top: 262, left: 690, width: 240, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 40}px)`, filter: drop}}>
    <svg width={130} height={270} viewBox="0 0 130 270">
      {[-1, 1].map((s) => <g key={s}>{Array.from({length: N}, (_, i) => {
        const yy = 20 + i * 16, open = Math.max(0, y + 20 - yy) * 0.19;
        return <g key={i}><rect x={65 + s * (18 + open) - 11} y={yy - 9} width={22} height={18} fill={INK} /><rect x={65 + s * (4 + open) - 7} y={yy - 4 + (s > 0 ? 4 : 0)} width={14} height={6} rx={2} fill={G} /></g>;
      })}</g>)}
      <g transform={`translate(65 ${24 + y})`}><path d="M-15 -14 H15 L11 14 H-11 Z" fill={CREAM} stroke={INK} strokeWidth={3} /><rect x={-7} y={8} width={14} height={32} rx={6} fill={CREAM} stroke={INK} strokeWidth={3} /></g>
    </svg>
    <Txt size={30} gold style={{marginTop: 12}}>{label}</Txt></div></Beat>;
};

/** 8. Wuduk: titisan jatuh, kemudian tanda selesai. */
const Wuduk: React.FC = () => {
  const f = useCurrentFrame(), a = T(15.7), ok = T(17.5), p = usePop(a), q = usePop(ok, 11, 240);
  const D = 'M50 4 C66 34 88 54 88 82 A38 38 0 0 1 12 82 C12 54 34 34 50 4 Z';
  return <Beat from={a} to={T(18.12)}><div style={{...COL, left: 690, width: 240, top: 268, height: 320, filter: drop}}>
    {[0, 1, 2].map((i) => { const t = ((f - a + i * 9) % 27) / 27; return <svg key={i} width={34} height={42} viewBox="0 0 100 124" style={{position: 'absolute', left: 30 + i * 74, top: 190 + t * 110, opacity: 1 - t}}><path d={D} fill="#BFE6FF" /></svg>; })}
    <svg width={150} height={186} viewBox="0 0 100 124" style={{transform: `scale(${p})`}}><path d={D} fill="#7CC4F2" stroke={CREAM} strokeWidth={4} /><path d="M28 76 A24 24 0 0 0 42 102" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      {f >= ok && <path d="M33 78 L46 92 L70 62" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - Math.min(1, q))} />}</svg>
  </div></Beat>;
};

/** 9. Kilauan halus masa tunjuk samping, kemudian AUTO HANDSOME. */
const Star: React.FC<{x: number; y: number; s: number; at: number}> = ({x, y, s, at}) => {
  const t = useCurrentFrame() - at; if (t < 0 || t > 20) return null;
  const k = Math.sin((t / 20) * Math.PI);
  return <svg width={s} height={s} viewBox="0 0 100 100" style={abs(x, y, {transform: `scale(${k}) rotate(${t * 3}deg)`, filter: 'drop-shadow(0 0 10px rgba(255,220,150,.9))'})}><path d="M50 0 C54 38 62 46 100 50 C62 54 54 62 50 100 C46 62 38 54 0 50 C38 46 46 38 50 0 Z" fill="#FFF3D2" /></svg>;
};
const Handsome: React.FC = () => {
  const a = T(21.02), b = T(21.32), r = T(21.4);
  return <><Star x={690} y={420} s={80} at={T(19.58)} /><Star x={210} y={560} s={60} at={T(19.8)} /><Star x={760} y={620} s={56} at={T(20.05)} />
    <Beat from={r} to={T(23.3)}><Ketupat x={96} l={262} s={120} at={r} /><Ketupat x={250} l={200} s={92} at={r + 3} /></Beat>
    <Beat from={a} to={T(22.36)}><div style={{...COL, left: 612, width: 318, top: 280}}><Pop at={a}><Txt size={88}>AUTO</Txt></Pop><Pop at={b}><Txt size={50} gold style={{marginTop: 10}}>HANDSOME</Txt></Pop></div>
      <Star x={640} y={420} s={70} at={b + 3} /><Star x={850} y={440} s={90} at={b + 7} /><Star x={230} y={400} s={70} at={b + 10} /></Beat></>;
};

/** 10. OOTD: pemidang kamera + kilat. */
const SNAP = T(22.66);
const Ootd: React.FC = () => {
  const f = useCurrentFrame(), a = T(22.34), k = ease(f, a, a + 8), s = 50 * (1 - k);
  const c = (r: number, st: React.CSSProperties) => <svg width={80} height={80} style={{position: 'absolute', ...st, transform: `rotate(${r}deg)`}}><path d="M5 76 V5 H76" fill="none" stroke="#fff" strokeWidth={7} /></svg>;
  return <Beat from={a} to={T(23.3)}><div style={{position: 'absolute', left: SAFE.left - s, right: SAFE.right - s, top: 262 - s, height: 1030 + 2 * s, opacity: k, filter: 'drop-shadow(0 0 8px rgba(0,0,0,.6))'}}>{c(0, {left: 0, top: 0})}{c(90, {right: 0, top: 0})}{c(180, {right: 0, bottom: 0})}{c(270, {left: 0, bottom: 0})}</div></Beat>;
};
const Flash: React.FC = () => <AbsoluteFill style={{background: '#fff', opacity: interpolate(useCurrentFrame() - SNAP, [-1, 0, 7], [0, 0.5, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />;

/** 11. Cut budget: gunting potong BUD|GET, separuh jatuh, bar mengecil. Dia di kanan frame, jadi grafik di kiri. */
const Budget: React.FC = () => {
  const f = useCurrentFrame(), a = T(24.1), c0 = T(24.4), c1 = T(24.8), p = usePop(a);
  const y = interpolate(f, [c0, c1], [-62, 96], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), fall = Math.max(0, f - c1), bar = ease(f, T(25.4), T(26.0), 1, 0.3), snip = Math.abs(Math.sin(f * 0.9)) * 24;
  return <Beat from={a} to={T(26.42)}><div style={abs(74, 310, {width: 330, opacity: Math.min(1, p * 2), transform: `translateX(${(1 - p) * -80}px)`})}>
    <div style={{display: 'flex'}}><Txt size={72}>BUD</Txt><Txt size={72} style={{transform: `translate(${fall * 1.5}px, ${0.35 * fall * fall}px) rotate(${fall * 2.4}deg)`, opacity: Math.max(0, 1 - fall / 18)}}>GET</Txt></div>
    {f < c1 + 2 && <svg width={110} height={110} viewBox="-55 -55 110 110" style={abs(102, y - 55, {filter: drop})}><g transform="rotate(90)">{[1, -1].map((s) => <g key={s} transform={`rotate(${s * snip})`}><path d={`M-6 0 L48 ${-5 * s} L44 ${3 * s} Z`} fill={CREAM} stroke={INK} strokeWidth={3} /><circle cx={-26} cy={14 * s} r={12} fill="none" stroke={G} strokeWidth={7} /><path d={`M-16 ${8 * s} L0 0`} stroke={G} strokeWidth={7} /></g>)}</g></svg>}
    {f >= c1 + 4 && <div style={{position: 'absolute', top: 100, width: 300, height: 22, borderRadius: 11, background: 'rgba(20,17,15,.6)', opacity: ease(f, c1 + 4, c1 + 9), boxShadow: '0 0 12px rgba(255,210,122,.35)'}}><div style={{width: `${bar * 100}%`, height: '100%', borderRadius: 11, background: G}} /></div>}
  </div></Beat>;
};
/** 12. Setahun sekali: kalendar selak ke satu tarikh. */
const Kalendar: React.FC = () => {
  const f = useCurrentFrame(), a = T(26.9), hit = T(27.4), p = usePop(a), q = usePop(hit, 10, 260);
  return <Beat from={a} to={T(28.12)}><div style={abs(84, 290, {width: 220, height: 230, borderRadius: 24, overflow: 'hidden', background: CREAM, transform: `scale(${p}) rotate(${-4 * p}deg)`, boxShadow: '0 0 20px rgba(255,210,122,.4), 0 10px 22px rgba(0,0,0,.45)', textAlign: 'center', color: INK})}>
    <div style={{...mont(27), background: '#9C2433', color: '#fff', padding: '16px 0 14px'}}>SETAHUN</div>
    {f < hit ? <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 22px)', gap: 13, justifyContent: 'center', marginTop: 24}}>{Array.from({length: 20}, (_, i) => <div key={i} style={{width: 22, height: 22, borderRadius: 6, background: i <= (f - a) * 2 ? '#CDBFA9' : '#E9DFCE'}} />)}</div>
      : <div style={{...mont(112, 900), marginTop: 30, transform: `scale(${1.5 - 0.5 * q})`}}>1x</div>}
  </div></Beat>;
};

/** 13. Link di bawah: anak panah mengalir ke bawah. 14. Jam last minute. 15. Check out. */
const Panah: React.FC<{x: number; y0: number; y1: number; a: number}> = ({x, y0, y1, a}) => {
  const f = useCurrentFrame() - a, H = y1 - y0;
  return <div style={abs(x, y0, {opacity: ease(f, 0, 6), filter: drop})}>{[0, 1, 2, 3].map((i) => { const t = (f / 34 + i / 4) % 1; return <svg key={i} width={84} height={52} viewBox="0 0 84 52" style={{position: 'absolute', top: t * H, opacity: Math.sin(t * Math.PI)}}><path d="M8 8 L42 42 L76 8" fill="none" stroke={G} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></svg>; })}</div>;
};
const Link: React.FC = () => {
  const a = T(28.46), p = usePop(T(28.96));
  return <Beat from={a} to={T(29.5)}><div style={{...COL, top: 290}}><div style={{transform: `scale(${Math.max(0, p)})`, display: 'flex', alignItems: 'center', gap: 16, background: CREAM, borderRadius: 50, padding: '22px 34px', color: INK, boxShadow: '0 0 22px rgba(255,210,122,.5), 0 8px 18px rgba(0,0,0,.4)'}}>
    <svg width={44} height={44} viewBox="0 0 44 44" fill="none" stroke="#9C2433" strokeWidth={6} strokeLinecap="round"><path d="M19 25 a9 9 0 0 0 13 0 l6 -6 a9 9 0 0 0 -13 -13 l-3 3" /><path d="M25 19 a9 9 0 0 0 -13 0 l-6 6 a9 9 0 0 0 13 13 l3 -3" /></svg><span style={mont(44)}>LINK</span></div></div>
    <Panah x={748} y0={430} y1={1180} a={a} /></Beat>;
};
const Jam: React.FC = () => {
  const f = useCurrentFrame(), a = T(29.5), stop = T(30.66), p = usePop(a), k = Math.min(1, (f - a) / (stop - a)), e = 1 - (1 - k) ** 2, sh = f > stop ? Math.sin(f * 2.2) * 4 : 0;
  return <Beat from={a} to={T(31.4)}><div style={{...COL, top: 280, filter: drop}}><svg width={220} height={220} viewBox="0 0 220 220" style={{transform: `scale(${p}) rotate(${sh}deg)`}}>
    <circle cx={110} cy={110} r={98} fill={CREAM} stroke={INK} strokeWidth={9} />{Array.from({length: 12}, (_, i) => <rect key={i} x={106} y={24} width={8} height={i % 3 ? 10 : 20} rx={3} fill={INK} transform={`rotate(${i * 30} 110 110)`} />)}
    <rect x={104} y={60} width={12} height={56} rx={6} fill={INK} transform={`rotate(${-90 + 90 * e - 3} 110 110)`} /><rect x={106} y={36} width={8} height={80} rx={4} fill="#D8402C" transform={`rotate(${1074 * e} 110 110)`} /><circle cx={110} cy={110} r={11} fill={INK} /></svg></div></Beat>;
};
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(35.2), tap = T(35.56), p = usePop(a - 2), q = ease(f, tap - 3, tap), r = ease(f, tap, tap + 5);
  return <Beat from={a} to={99999}><div style={{...COL, left: 606, width: 316, top: 290}}><div style={{...mont(38), background: G, color: INK, borderRadius: 50, padding: '28px 32px', transform: `scale(${p * (1 - 0.1 * q + 0.13 * r)})`, boxShadow: `0 0 ${20 + 26 * r}px rgba(255,210,122,.7), 0 8px 18px rgba(0,0,0,.4)`}}>CHECK OUT</div></div>
    <Panah x={748} y0={430} y1={1180} a={a} /></Beat>;
};

/** Kapsyen Montserrat kecil dengan glow. */
const Captions: React.FC = () => {
  const f = useCurrentFrame(), C = edit.caps;
  const i = C.findIndex((c, k) => f >= Math.floor(c[0].fr) && f < Math.floor(C[k + 1]?.[0].fr ?? edit.total));
  if (i < 0) return null;
  const c = C[i], a = Math.floor(c[0].fr), k = ease(f, a, a + 5);
  if (f > c[c.length - 1].to + 14) return null;
  return <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: 1340, display: 'flex', justifyContent: 'center', gap: 19, transform: `translateY(${(1 - k) * 14}px)`}}>
    {c.map((w, n) => { const on = f >= Math.floor(w.fr), g = w.key && on, t = f - Math.floor(w.fr), z = g ? interpolate(t, [0, 3, 8], [0.9, 1.12, 1], {extrapolateRight: 'clamp'}) : 1; return <span key={n} style={{...mont(54), display: 'inline-block', transform: `scale(${z})`, color: g ? G : '#fff', opacity: on ? 1 : 0.5, textShadow: g ? GLOW : WGLOW}}>{w.t}</span>; })}
  </div>;
};

const HA = T(21.02), HB = T(23.3), CA = T(35.2);
const Behind: React.FC = () => <><Rays from={PA} to={PB} x={500} y={900} o={0.45} /><Rays from={HA} to={HB} x={490} y={470} o={0.6} /><Rays from={CA} to={edit.total + 9} x={520} y={560} o={0.5} />
  <Sweep at={T(8.95)} /><Sweep at={T(15.29)} /><Sweep at={T(23.92)} /><Sweep at={T(28.46)} /><Kids /><Price /><Warna /><Saiz /><Fit />
  <Zip a={T(11.24)} hit={T(12.0)} to={T(12.57)} label="PINGGANG" /><Zip a={T(12.9)} hit={T(13.5)} to={T(13.95)} label="LENGAN" />
  <Wuduk /><Handsome /><Budget /><Kalendar /><Link /><Jam /><Cta /></>;
const Beats: React.FC = () => <><Photo /><Ootd /><Flash /></>;

/** Zoom pantas pada kata penting + hentak kecil pada setiap potongan. */
const HIT: [number, number][] = [[T(3.62), 0.06], [T(5.54), 0.05], [T(12.0), 0.05], [T(13.5), 0.04], [T(17.5), 0.04], [T(19.58), 0.05], [T(21.32), 0.07], [SNAP, 0.06], [T(24.8), 0.05], [T(27.4), 0.06], [T(30.24), 0.05], [T(35.56), 0.06], ...edit.segs.slice(1).map((g): [number, number] => [g.from_, 0.04])];
const punch = (f: number) => HIT.reduce((m, [at, k]) => Math.max(m, f < at - 2 ? 0 : f < at + 1 ? k * (f - at + 3) / 3 : k * Math.exp(-(f - at - 1) / 7)), 0);
/** Latar malap dan kabur sikit bila grafik keluar. */
const DIM: [number, number][] = [[PA, PB], [T(6.2), T(7.42)], [T(8.3), T(9.93)], [T(11.24), T(12.57)], [T(12.9), T(13.95)], [T(15.7), T(18.12)], [HA, HB], [T(26.9), T(28.12)], [T(29.5), T(31.4)], [CA, edit.total + 9]];
const dim = (f: number) => Math.max(0, ...DIM.map(([a, b]) => Math.min(ease(f, a, a + 6), ease(f, b - 6, b, 1, 0))));
const bgFilter = (f: number) => { const k = dim(f); return k ? `brightness(${1 - 0.42 * k}) blur(${5 * k}px)` : ''; };
/** Garisan pelekat putih keliling badan masa AUTO HANDSOME hingga OOTD, dan CTA. */
const fgFilter = (f: number) => {
  const k = Math.max(Math.min(ease(f, T(21.32), T(21.32) + 4), ease(f, HB - 6, HB, 1, 0)), ease(f, T(35.56), T(35.56) + 4));
  const w = 5 * k; return k ? `drop-shadow(${w}px 0 0 #fff) drop-shadow(${-w}px 0 0 #fff) drop-shadow(0 ${-w}px 0 #fff) drop-shadow(0 0 ${14 * k}px rgba(255,210,122,.8))` : '';
};

const sfx: Sfx[] = [
  ['m2358', 1, 0.03, 0.3], ['m2358', 6, 0.03, 0.2], ['m2358', 12, 0.03, 0.24],
  ['m1490', PA, 0.71, 0.3], ['m2364', PA + 3, 0.01, 0.3], ['m2350', PA + 10, 0.46, 0.26], ['m1489', PB, 0.71, 0.2],
  ['m1490', T(8.95), 0.71, 0.2], ['m1490', T(15.29), 0.71, 0.2], ['m1490', T(23.92), 0.71, 0.2], ['m1317', T(21.4), 0.12, 0.22], ['m1317', T(21.4) + 3, 0.12, 0.2],
  ['m2903', T(3.4), 0.91, 0.24], ['m1993', T(3.9), 0.34, 0.3],
  ...WARNA.map((_, i): Sfx => ['m2568', T(6.28) + (i % 5) * 3 + Math.floor(i / 5) * 5, 0, 0.17]),
  ['m3005', T(8.34), 0.03, 0.24], ['m3005', T(8.95), 0.03, 0.26], ['m2364', T(9.22), 0.01, 0.28],
  ['m1489', T(10.66), 0.71, 0.3],
  ['zip', T(12.0), 0.26, 0.3], ['zip', T(13.5), 0.26, 0.3],
  ['m1317', T(15.7), 0.12, 0.3], ['m1311', T(16.1), 0.41, 0.28], ['ding', T(17.5), 0.15, 0.16],
  ['m1492', T(18.2), 1.08, 0.2], ['m2350', T(19.7), 0.46, 0.18],
  ['m2358', T(21.02), 0.03, 0.26], ['m2903', T(21.34), 0.91, 0.26], ['m1430', SNAP, 0.14, 0.38],
  ['m2378', T(24.4), 0.25, 0.4], ['m1489', T(25.7), 0.71, 0.24], ['m1120', T(26.9), 0.1, 0.34], ['m1485', T(27.4), 0.14, 0.22],
  ['m1490', T(28.5), 0.71, 0.24], ['m2356', T(28.96), 0.05, 0.22],
  ['m1063', T(29.6), 0.1, 0.22], ['m1485', T(30.66), 0.14, 0.24],
  ['m1490', T(35.2), 0.71, 0.24], ['m2585', T(35.56), 0, 0.32], ['ding', T(35.6), 0.15, 0.2],
];

export const video: VideoDef = {id: 'baju-melayu', edit, Beats, Behind, Captions, punch, bgFilter, fgFilter, sfx, zoom: [1, 1.04, 1, 1.04, 1, 1, 1.03]};
