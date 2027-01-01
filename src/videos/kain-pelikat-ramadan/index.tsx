import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Beat, Sfx, Slab, VideoDef, abs, ease, font, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
const END = edit.total;

// Warna malam Ramadan: hijau zamrud, emas pelita, krim.
const N = {night: '#0C332D', deep: '#071F1C', gold: '#F4C24F', cream: '#FBF3DF', red: '#C8432F'};
const shadow = '0 16px 36px rgba(4,20,18,.45)';

// Corak pelikat ikut warna kain sebenar dalam footage.
const CLOTH = [['#7A3B36', '#7F97A6', '#E0A64B'], ['#A79A98', '#5D5354', '#B4545C'], ['#3C393D', '#6D6668', '#D99A3E'], ['#5F7C8C', '#7A3B36', '#EADBC0']];
const Kain: React.FC<{i: number; w: number; h: number; r?: number}> = ({i, w, h, r = 12}) => {
  const [a, b, c] = CLOTH[i % 4], id = `k${i % 4}-${w}-${h}`;
  return <svg width={w} height={h} style={{display: 'block', borderRadius: r, flex: 'none'}}>
    <defs><pattern id={id} width={56} height={56} patternUnits="userSpaceOnUse">
      <rect width={56} height={56} fill={a} />
      <rect x={6} width={18} height={56} fill={b} opacity={0.6} /><rect y={6} width={56} height={18} fill={b} opacity={0.6} />
      <path d="M36 0V56M42 0V56M0 36H56M0 42H56" stroke={c} strokeWidth={2.2} opacity={0.9} />
    </pattern></defs><rect width={w} height={h} fill={`url(#${id})`} /></svg>;
};

const Moon: React.FC<{s: number; color?: string}> = ({s, color = N.gold}) => <svg width={s} height={s} viewBox="0 0 100 100" style={{display: 'block', flex: 'none'}}>
  <path d="M62 6 A45 45 0 1 0 94 68 A37 37 0 1 1 62 6 Z" fill={color} />
  <path d="M76 24 L80 35 L92 35 L82 42 L86 54 L76 47 L66 54 L70 42 L60 35 L72 35 Z" fill={color} /></svg>;

/** Pelita gantung di dua penjuru atas, jauh dari muka. */
const Lantern: React.FC<{x: number; len: number; s: number; ph: number; k: number}> = ({x, len, s, ph, k}) => {
  const f = useCurrentFrame(), glow = 0.75 + 0.25 * Math.sin(f / 5 + ph);
  return <div style={abs(x - 50 * s, -10, {transformOrigin: 'top center', transform: `translateY(${(1 - k) * -(len + 200)}px) rotate(${Math.sin(f / 17 + ph) * 4}deg)`})}>
    <svg width={100 * s} height={len + 150 * s} viewBox={`0 0 ${100 * s} ${len + 150 * s}`} style={{overflow: 'visible', display: 'block'}}>
      <defs><radialGradient id={`g${x}`}><stop offset="0" stopColor="#FFD877" stopOpacity={0.7 * glow} /><stop offset="1" stopColor="#FFD877" stopOpacity={0} /></radialGradient></defs>
      <path d={`M${50 * s} 0V${len}`} stroke={N.gold} strokeWidth={4} />
      <g transform={`translate(0 ${len}) scale(${s})`}>
        <circle cx={50} cy={74} r={105} fill={`url(#g${x})`} />
        <circle cx={50} cy={4} r={8} fill="none" stroke={N.gold} strokeWidth={4} />
        <path d="M50 10 C54 26 76 28 78 42 H22 C24 28 46 26 50 10Z" fill={N.gold} />
        <path d="M20 46 H80 L88 78 L72 116 H28 L12 78Z" fill={N.night} stroke={N.gold} strokeWidth={5} strokeLinejoin="round" />
        <path d="M50 54 C64 66 66 84 60 108 H40 C34 84 36 66 50 54Z" fill="#FFDf8A" opacity={glow} />
        <path d="M26 118 H74 L66 132 H34Z" fill={N.gold} /><path d="M50 132V148" stroke={N.gold} strokeWidth={5} />
      </g></svg></div>;
};
const Lanterns: React.FC<{from: number; to: number; instant?: boolean}> = ({from, to, instant}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const k = (d: number) => (instant ? 1 : ease(f, from + d, from + d + 18)) * ease(f, to - 9, to, 1, 0);
  return <><Lantern x={84} len={120} s={1.15} ph={0} k={k(0)} /><Lantern x={186} len={30} s={0.8} ph={2} k={k(3)} />
    <Lantern x={996} len={90} s={1.15} ph={1} k={k(2)} /><Lantern x={894} len={14} s={0.75} ph={3} k={k(5)} /></>;
};

/** 1. Hook: harga luar lawan harga ini. */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), a = T(9.95), y = T(10.42), b = T(11.2);
  const p = usePop(a, 13, 230), q = usePop(b, 10, 230), dim = ease(f, y, y + 6), cut = ease(f, y, y + 8);
  return <Beat from={0} to={T(11.88)}>
    <Slab at={-8} x={70} y={884} bg={N.gold} fg={N.deep} size={82} wdth={92}>4 KAIN PELIKAT</Slab>
    {f >= a && <div style={abs(70, 1020, {width: 370, height: 230, borderRadius: 24, background: N.cream, boxShadow: shadow, padding: '30px 30px', boxSizing: 'border-box', opacity: 1 - 0.25 * dim, transform: `scale(${(0.8 + 0.2 * p) * (1 - 0.06 * dim)})`, transformOrigin: 'left center'})}>
      <div style={{...font(40, 95, 650), color: N.night}}>Luar sana</div>
      <div style={{...font(102, 76, 900), color: N.deep, marginTop: 24}}>RM100</div>
      <svg width={330} height={100} style={abs(18, 98)}><path d="M6 78 L316 20" stroke={N.red} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cut} opacity={cut > 0.01 ? 1 : 0} /></svg></div>}
    {f >= y && <div style={abs(462, 1000, {width: 468, height: 270, borderRadius: 26, background: N.night, border: `6px solid ${N.gold}`, boxShadow: shadow, padding: '28px 32px', boxSizing: 'border-box', transform: `translateX(${(1 - ease(f, y, y + 9)) * 560}px)`})}>
      <div style={{...font(42, 95, 650), color: N.cream}}>Yang ini tak sampai</div>
      {f >= b && <div style={{...font(150, 80, 900), color: N.gold, marginTop: 22, transform: `scale(${interpolate(q, [0, 1], [1.6, 1])})`, opacity: Math.min(1, q * 2), transformOrigin: 'left center'}}>RM40</div>}</div>}
  </Beat>;
};
const Note: React.FC<{from: number; to: number}> = ({from, to}) => {
  const f = useCurrentFrame();
  return <Beat from={from} to={to}><div style={abs(70, 1284, {...font(30, 94, 650), background: N.deep, color: N.cream, padding: '8px 16px 6px', borderRadius: 10, opacity: ease(f, from, from + 6)})}>Ikut promosi semasa, harga boleh berubah</div></Beat>;
};

/** 2. Viral: graf naik mendadak. */
const Viral: React.FC = () => {
  const f = useCurrentFrame(), a = T(7.0), d = ease(f, a, T(7.64)), p = usePop(a);
  return <Beat from={a} to={T(8.0)}>
    <div style={abs(70, 1010, {width: 430, height: 250, borderRadius: 26, background: N.night, boxShadow: shadow, transform: `scale(${p})`, transformOrigin: 'left bottom', overflow: 'hidden'})}>
      <svg width={430} height={250}><path d="M24 214 C150 206 210 190 270 130 S350 60 386 40" fill="none" stroke={N.gold} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
        <path d="M352 34 L396 32 L388 76" fill="none" stroke={N.gold} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={d > 0.96 ? 1 : 0} /></svg>
      <div style={abs(28, 30, {...font(82, 90, 900), color: N.cream})}>VIRAL</div></div>
  </Beat>;
};

/** 3. Tebal: berat huruf bertambah, garis ikut menebal. */
const Tebal: React.FC = () => {
  const f = useCurrentFrame(), a = T(12.96), h = T(13.22), k = ease(f, h, h + 12), p = usePop(a);
  return <Beat from={a} to={T(14.12)}>
    <div style={abs(70, 1010, {width: 470, borderRadius: 26, background: N.cream, boxShadow: shadow, padding: '30px 32px 28px', boxSizing: 'border-box', transform: `translateX(${(1 - p) * -560}px)`})}>
      <div style={{...font(112, 72 + 22 * k, 200 + 700 * k), color: N.night}}>TEBAL</div>
      <div style={{height: 82, marginTop: 14, display: 'flex', alignItems: 'center'}}><div style={{height: 10 + 72 * k, overflow: 'hidden', borderRadius: 10}}><Kain i={0} w={406} h={82} r={0} /></div></div></div>
  </Beat>;
};

/** 4. Jahitan: benang menjahit label; kemudian "cincai" dipotong. */
const Jahit: React.FC = () => {
  const f = useCurrentFrame(), a = T(14.4), e = T(15.4), c = T(16.95), p = usePop(a), q = usePop(c), x = ease(f, T(17.4), T(17.4) + 7);
  const L = 440, H = 220, s = interpolate(f, [a + 3, e + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const per = 2 * (L - 36 + H - 36), pos = s * per;
  const w = L - 36, h = H - 36;
  const [nx, ny] = pos < w ? [pos, 0] : pos < w + h ? [w, pos - w] : pos < 2 * w + h ? [2 * w + h - pos, h] : [0, per - pos];
  return <>
    <Beat from={a} to={T(16.3)}>
      <div style={abs(70, 1040, {width: L, height: H, borderRadius: 20, background: N.night, boxShadow: shadow, transform: `scale(${p})`, transformOrigin: 'left bottom'})}>
        <svg width={L} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <defs><clipPath id="st"><path d={`M18 18H${18 + w}V${18 + h}H18Z`} /></clipPath><mask id="sm"><path d={`M18 18H${18 + w}V${18 + h}H18Z`} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray={`${pos} ${per}`} /></mask></defs>
          <path d={`M18 18H${18 + w}V${18 + h}H18Z`} fill="none" stroke={N.gold} strokeWidth={6} strokeDasharray="20 11" mask="url(#sm)" />
          {s < 1 && <g transform={`translate(${18 + nx} ${18 + ny + Math.abs(Math.sin(f * 1.3)) * -14}) rotate(35)`}><path d="M0 0 L-6 -74 Q0 -90 6 -74Z" fill="#fff" stroke={N.deep} strokeWidth={3} /></g>}
        </svg>
        <div style={abs(44, 50, {...font(48, 95, 650), color: N.cream})}>Jahitan</div>
        <div style={abs(44, 108, {...font(68, 82, 900), color: N.gold, opacity: ease(f, e, e + 5), transform: `scale(${ease(f, e, e + 6, 1.35, 1)})`, transformOrigin: 'left center'})}>ELOK GILA</div></div>
    </Beat>
    <Beat from={c} to={T(17.9)}>
      <div style={abs(70, 1080, {...font(96, 92, 900), color: N.night, background: N.cream, borderRadius: 18, padding: '24px 30px 20px', boxShadow: shadow, transform: `scale(${q}) rotate(${-4 + Math.sin(f / 2) * 1.2 * (1 - x)}deg)`, transformOrigin: 'left bottom'})}>CINCAI
        <svg width={420} height={130} style={abs(0, 4)}><path d="M14 104 L400 30" stroke={N.red} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - x} opacity={x > 0.01 ? 1 : 0} /></svg></div>
    </Beat>
  </>;
};

/** 5. Terawih: tingkap gerbang, bulan naik di belakang kubah. */
const Terawih: React.FC = () => {
  const f = useCurrentFrame(), a = T(18.98), h = T(19.5), p = usePop(a), up = ease(f, a + 2, a + 24);
  return <Beat from={a} to={T(20.3)}>
    <div style={abs(70, 910, {transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 1.6), filter: 'drop-shadow(0 14px 26px rgba(4,20,18,.45))'})}>
      <svg width={300} height={370} viewBox="0 0 300 370"><defs><clipPath id="arch"><path d="M10 360 V150 C10 90 110 70 150 10 C190 70 290 90 290 150 V360Z" /></clipPath></defs>
        <g clipPath="url(#arch)"><rect width={300} height={370} fill={N.night} />
          {[[70, 150], [232, 138], [100, 205], [212, 200], [150, 78]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill={N.cream} opacity={0.5 + 0.5 * Math.sin(f / 4 + i * 2)} />)}
          <g transform={`translate(98 ${250 - 130 * up})`}><path d="M62 6 A45 45 0 1 0 94 68 A37 37 0 1 1 62 6 Z" fill={N.gold} /></g>
          <path d="M0 370V318H56V262L66 244L76 262V318H92C92 280 132 274 150 246C168 274 208 280 208 318H224V262L234 244L244 262V318H300V370Z" fill={N.deep} /></g>
        <path d="M10 360 V150 C10 90 110 70 150 10 C190 70 290 90 290 150 V360Z" fill="none" stroke={N.gold} strokeWidth={8} strokeLinejoin="round" /></svg></div>
    <Slab at={a + 3} x={392} y={1090} bg={N.cream} fg={N.night} size={44} wdth={95}>Standby untuk</Slab>
    <Slab at={h} x={392} y={1168} bg={N.gold} fg={N.deep} size={88} wdth={88}>TERAWIH</Slab>
  </Beat>;
};

/** 6. Tukar-tukar: tujuh hari, kain bertukar setiap hari. */
const DAYS = ['I', 'S', 'R', 'K', 'J', 'S', 'A'];
const Tukar: React.FC = () => {
  const f = useCurrentFrame(), a = T(20.36), sw = T(20.96), same = T(22.0), back = T(22.9), p = usePop(a);
  return <Beat from={a} to={T(23.36)}>
    <div style={abs(70, 1040, {width: 860, height: 224, borderRadius: 26, background: N.cream, boxShadow: shadow, padding: '24px 26px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', transform: `translateY(${(1 - p) * 200}px)`, opacity: Math.min(1, p * 1.5)})}>
      {DAYS.map((d, i) => {
        // sama semua -> berselang-seli -> (sebut "yang sama je") sama -> berselang semula
        const t1 = sw + i * 2, t2 = same + i, t3 = back + i, t = f >= t3 ? t3 : f >= t2 ? t2 : t1;
        const cloth = f < t1 + 3 ? 1 : f < t2 + 3 ? i % 4 : f < t3 + 3 ? 1 : i % 4;
        const flip = f >= t && f < t + 7 ? Math.abs(Math.cos(((f - t) / 6) * Math.PI)) : 1;
        return <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${ease(f, a + i * 2, a + i * 2 + 6)})`}}>
          <span style={{...font(38, 100, 850), color: N.night}}>{d}</span>
          <div style={{transform: `scaleX(${flip})`}}><Kain i={cloth} w={102} h={118} /></div></div>;
      })}</div>
  </Beat>;
};

/** 7. Ramadan: malam turun, tulisan emas, cahaya pelita. */
const Ramadan: React.FC = () => {
  const f = useCurrentFrame(), a = T(23.8), h = T(24.75), to = T(25.3), p = usePop(h, 13, 190);
  return <Beat from={a} to={to}>
    <Slab at={a} x={70} y={960} bg={N.cream} fg={N.night} size={58} wdth={95}>Tak lama lagi</Slab>
    {f >= h && <div style={abs(70, 1066, {width: 860, height: 200, borderRadius: 30, background: `linear-gradient(100deg, ${N.night}, ${N.deep})`, border: `6px solid ${N.gold}`, boxSizing: 'border-box', boxShadow: shadow, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: Math.min(1, p * 2)})}>
      <div style={{transform: `rotate(${(1 - p) * -70}deg)`}}><Moon s={130} /></div>
      <span style={{...font(124, 84, 900), color: N.gold}}>RAMADAN</span></div>}
  </Beat>;
};
const Dusk: React.FC = () => {
  const f = useCurrentFrame(), a = T(23.6), z = T(25.3);
  const o = ease(f, a, a + 14) * ease(f, z - 6, z, 1, 0);
  if (o <= 0) return null;
  // Vignet malam: tengah (muka) kekal terang.
  return <div style={{position: 'absolute', inset: 0, opacity: o, background: 'radial-gradient(ellipse 62% 50% at 50% 28%, rgba(7,31,28,0) 45%, rgba(7,31,28,.72) 100%)'}}>
    {Array.from({length: 16}, (_, i) => { const x = (i * 397) % 1000 + 40, y = 900 - (((i * 211) % 700) + (f - a) * (2 + (i % 3))); return (x > 230 && x < 850) ? null : <div key={i} style={abs(x, y, {width: 10, height: 10, borderRadius: 5, background: N.gold, boxShadow: `0 0 18px 6px rgba(244,194,79,.6)`, opacity: 0.45 + 0.45 * Math.sin(f / 5 + i)})} />; })}
  </div>;
};

/** 8. Dua kegunaan, ditanda bila disebut "sesuai". */
const Sesuai: React.FC = () => {
  const f = useCurrentFrame(), a = T(27.5), h = T(28.76);
  const Row = ({at, tick, y, t}: {at: number; tick: number; y: number; t: string}) => {
    const p = usePop(at), k = ease(f, tick, tick + 7);
    return f < at ? null : <div style={abs(70, y, {width: 490, height: 112, borderRadius: 22, background: N.cream, boxShadow: shadow, display: 'flex', alignItems: 'center', gap: 24, padding: '0 26px', boxSizing: 'border-box', transform: `translateX(${(1 - p) * -540}px)`})}>
      <svg width={66} height={66} style={{flex: 'none'}}><rect x={4} y={4} width={58} height={58} rx={16} fill={k > 0.1 ? N.night : 'none'} stroke={N.night} strokeWidth={6} /><path d="M18 34 L30 46 L50 21" fill="none" stroke={N.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={k > 0.01 ? 1 : 0} /></svg>
      <span style={{...font(62, 90, 850), color: N.night}}>{t}</span></div>;
  };
  return <Beat from={a} to={T(29.5)}><Row at={a} tick={h} y={1030} t="Pakai daily" /><Row at={T(28.3)} tick={h + 7} y={1156} t="Terawih" /></Beat>;
};

/** 9. CTA: link, kemudian 4 atau 8. */
const Link: React.FC = () => {
  const f = useCurrentFrame(), a = T(29.5), b = T(29.84), q = usePop(b, 10, 210), hop = Math.abs(Math.sin((f - a) / 5)) * 16;
  return <Beat from={a} to={T(31.26)}>
    <Slab at={a} x={70} y={1000} bg={N.cream} fg={N.night} size={50} wdth={95}>Link dalam</Slab>
    <Slab at={b} x={70} y={1088} bg={N.gold} fg={N.deep} size={94} wdth={92}>BEG KUNING</Slab>
    {f >= b && <svg width={200} height={219} viewBox="0 0 210 230" style={abs(716, 1010, {transform: `scale(${q}) rotate(${Math.sin((f - b) / 4) * 5}deg)`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 12px 18px rgba(4,20,18,.45))'})}>
      <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={N.deep} strokeWidth={13} strokeLinecap="round" />
      <path d="M24 74 H186 L200 218 H10 Z" fill="#FFCB1F" stroke={N.deep} strokeWidth={9} strokeLinejoin="round" />
      <path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={N.deep} strokeWidth={11} strokeLinecap="round" /></svg>}
    <svg width={90} height={90} style={abs(80, 1216, {transform: `translateY(${hop - 8}px)`, opacity: ease(f, a + 4, a + 9), filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.4))'})}><path d="M45 8V66M18 42L45 70L72 42" fill="none" stroke={N.gold} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </Beat>;
};
const Pack: React.FC = () => {
  const f = useCurrentFrame(), a = T(31.34), b = T(32.04), j = T(32.62), p = usePop(a), q = usePop(b), r = usePop(j, 10, 240), on = ease(f, j - 6, j);
  const Card = ({x, n, k, hot}: {x: number; n: number; k: number; hot: number}) => <div style={abs(x, 980, {width: 418, height: 290, borderRadius: 28, background: hot > 0.5 ? N.night : N.cream, border: `6px solid ${hot > 0.5 ? N.gold : N.cream}`, boxSizing: 'border-box', boxShadow: shadow, padding: '26px 24px', transform: `translateY(${(1 - k) * 180}px)`, opacity: Math.min(1, k * 1.6) * (n === 4 ? 1 - 0.25 * on : 1)})}>
    <div style={{display: 'flex', alignItems: 'baseline', gap: 14, color: hot > 0.5 ? N.gold : N.night}}><span style={font(140, 90, 900)}>{n}</span><span style={font(54, 92, 750)}>helai</span></div>
    <div style={{display: 'flex', gap: 6, marginTop: 14}}>{Array.from({length: n}, (_, i) => <div key={i} style={{transform: `scaleY(${ease(f, (n === 4 ? a : b) + i, (n === 4 ? a : b) + i + 6)})`, transformOrigin: 'bottom'}}><Kain i={i} w={38} h={82} r={6} /></div>)}</div></div>;
  return <Beat from={a} to={END + 10}>
    <Card x={70} n={4} k={p} hot={0} />
    {f >= b && <Card x={512} n={8} k={q} hot={on} />}
    {f >= j && <div style={abs(528, 906, {...font(66, 90, 900), background: N.gold, color: N.deep, padding: '14px 20px 10px', borderRadius: 16, boxShadow: shadow, transform: `rotate(-4deg) scale(${interpolate(r, [0, 1], [1.7, 1])})`, opacity: Math.min(1, r * 2)})}>LAGI JIMAT</div>}
  </Beat>;
};

const Beats: React.FC = () => <>
  <Dusk />
  <Lanterns from={0} to={T(11.88)} instant /><Lanterns from={T(23.6)} to={T(25.3)} /><Lanterns from={T(31.3)} to={END + 20} />
  <Hook /><Note from={T(10.42)} to={T(11.88)} /><Viral /><Tebal /><Jahit /><Terawih /><Tukar /><Ramadan /><Sesuai /><Link /><Pack /></>;

const sfx: Sfx[] = [
  ['m562', 2, 0.06, 0.3], ['m2358', T(9.95), 0.03, 0.28], ['m1490', T(10.45), 0.71, 0.26], ['m2903', T(11.24), 0.91, 0.32], ['m1993', T(11.36), 0.08, 0.22],
  ['m1489', T(7.3), 0.71, 0.28],
  ['m1485', T(13.3), 0.14, 0.24],
  ['m3005', T(14.4), 0.03, 0.24], ['m1120', T(14.9), 0.1, 0.35], ['m2350', T(15.5), 0.46, 0.18], ['m1490', T(17.45), 0.71, 0.26],
  ['m3109', T(19.1), 0.1, 0.24], ['m558', T(19.5), 0.01, 0.2],
  ['m3005', T(20.4), 0.03, 0.24], ['m1489', T(21.1), 0.71, 0.26], ['m2568', T(22.04), 0, 0.28], ['m1490', T(22.96), 0.71, 0.22],
  ['m1492', T(24.7), 1.08, 0.26], ['m562', T(24.76), 0.06, 0.34], ['m3109', T(24.9), 0.1, 0.24],
  ['m1490', T(27.52), 0.71, 0.2], ['m2568', T(28.8), 0, 0.32], ['m2568', T(29.03), 0, 0.32],
  ['m3005', T(29.52), 0.03, 0.24], ['m2356', T(29.86), 0.05, 0.24],
  ['m2358', T(31.36), 0.03, 0.28], ['m2358', T(32.06), 0.03, 0.3], ['m2903', T(32.64), 0.91, 0.28], ['m1993', T(32.75), 0.08, 0.22],
];

export const video: VideoDef = {id: 'kain-pelikat-ramadan', edit, Beats, sfx, zoom: [1, 1.05, 1, 1, 1.04, 1, 1.05, 1]};
