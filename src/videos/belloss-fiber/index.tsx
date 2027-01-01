import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Beat, C, Sfx, VideoDef, abs, ease, font, timeline, usePop} from '../../lib';
import edit from './edit.json';

const T = timeline(edit);
/** Hujung segmen: mula segmen dibundarkan ke frame, jadi hujung boleh terlebih sedikit. */
const END = (s: number) => T(s - 0.04) + 1;
const G = {ink: '#12381C', green: '#3C8A2E', lime: '#9AD14B', pale: '#EDF6E1', pink: '#C2206B', red: '#E0392B', white: '#FFFFFF'};
const shadow = '0 14px 34px rgba(18,56,28,.28)';
const ad = (n: string) => staticFile(`media/belloss-fiber/ad/${n}`);
const mid = (y: number, more: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 70, width: 860, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', ...more});

const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const leaf = (x: number, y: number, s: number, r: number, k: number) => <svg key={k} width={s} height={s} viewBox="0 0 100 100" style={abs(x, y + Math.sin(f / 22 + k) * 14, {transform: `rotate(${r + Math.sin(f / 30 + k) * 6}deg)`})}>
    <path d="M8 92 C0 40 40 4 94 8 C98 62 60 98 8 92 Z" fill={G.lime} opacity={0.55} /><path d="M12 88 L78 24" stroke={G.green} strokeWidth={3} opacity={0.5} /></svg>;
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, #fff 0%, ${G.pale} 55%, #CFE8B2 100%)`}}>
    {leaf(-50, 240, 170, 20, 1)}{leaf(950, 560, 190, 200, 2)}{leaf(-40, 1560, 260, -10, 3)}{leaf(830, 1620, 300, 170, 4)}{leaf(430, 1720, 180, 60, 5)}
  </AbsoluteFill>;
};

// Footage asal dirakam mirror: diflip supaya label boleh dibaca. Sentiasa penuh skrin.
const Clip: React.FC<{i: number; dur: number}> = ({i, dur}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <OffthreadVideo muted src={staticFile('media/belloss-fiber/talk.mp4')} trimBefore={Math.round(edit.segs[i].src * edit.fps)}
      style={{width: '100%', height: '100%', transform: `scale(${interpolate(f, [0, dur], [1, 1.02])}) scaleX(-1)`, transformOrigin: '50% 0%', filter: 'contrast(1.05) saturate(1.08)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 58%, rgba(10,35,16,.38) 82%)'}} /></AbsoluteFill>;
};

// Ruang kosong bila kotak dipegang rendah: dinding kiri kepala (x 70-285, y 250-620) untuk grafik,
// jalur antara dagu dan label (y 655) untuk kapsyen.
const LANE: [number, number][] = [[14.26, 17.5], [18.0, 18.8], [6.82, 8.05], [8.4, 9.98], [12.34, 13.8], [18.88, 19.86], [22.43, 22.9], [23.0, 25.1]];
const inside = (fr: number, a: number, b: number) => fr >= T(a + 0.03) - 2 && fr < T(b);
const capPos: VideoDef['capPos'] = (fr) =>
  inside(fr, 15.2, 16.0) ? {left: 70, top: 598, size: 62} // kotak diangkat sekejap
  : inside(fr, 0, 1.3) || inside(fr, 2.74, 4.2) ? {left: 690, top: 880, size: 76, stack: true}
  : LANE.some(([a, b]) => inside(fr, a, b)) ? {left: 70, top: 652, size: 62} : null;

/** Babak penuh skrin: menggantikan footage, bukan menindih label. */
const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <AbsoluteFill><Bg /><AbsoluteFill style={{transform: `scale(${ease(f, from, from + 9, 1.07, 1)})`, transformOrigin: '46% 40%'}}>{children}</AbsoluteFill></AbsoluteFill>;
};
const Title: React.FC<{at: number; y: number; size: number; color?: string; wdth?: number; children: React.ReactNode}> = ({at, y, size, color = G.green, wdth = 95, children}) => {
  const p = usePop(at);
  return <div style={mid(y, {...font(size, wdth, 900), color, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 50}px)`})}>{children}</div>;
};

/** 1. Hook: usus tersumbat, di dinding kosong sebelah kepala. */
const Hook: React.FC = () => {
  const f = useCurrentFrame(), b = T(16.2), sad = f >= b, q = usePop(b, 9, 240), p = usePop(-6);
  const push = Math.max(0, Math.sin(f / 3.2)) * 7, w = sad ? Math.sin(f / 1.6) * 4 : 0;
  const pill = (t: string, size: number, bg: string, k: number) => <div style={{...font(size, 72, 900), width: 212, boxSizing: 'border-box', textAlign: 'center', background: bg, color: '#fff', padding: '9px 0 5px', borderRadius: 12, boxShadow: shadow, transform: `scale(${k})`}}>{t}</div>;
  return <Beat from={0} to={END(17.6)}>
    <div style={abs(70, 258, {width: 212, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8})}>
      <svg width={206} height={206} viewBox="0 0 200 200" style={{transform: `rotate(${w}deg) scale(${p * (1 + (sad ? 0.06 * Math.sin(Math.min(1, q) * Math.PI) : 0))})`, filter: 'drop-shadow(0 10px 18px rgba(18,56,28,.3))'}}>
        <circle cx={100} cy={100} r={95} fill="#fff" stroke={sad ? G.red : G.ink} strokeWidth={8} />
        <path d="M52 62 H132 Q152 62 152 82 Q152 102 132 102 H70 Q50 102 50 121 Q50 140 70 140 H148" fill="none" stroke={G.ink} strokeWidth={34} strokeLinecap="round" />
        <path d="M52 62 H132 Q152 62 152 82 Q152 102 132 102 H70 Q50 102 50 121 Q50 140 70 140 H148" fill="none" stroke="#F59BB0" strokeWidth={24} strokeLinecap="round" />
        {[0, 1, 2].map((i) => <circle key={i} cx={62 + i * 24 + push} cy={62} r={9} fill="#8A5A2B" />)}
        <g transform={`translate(${118 + push * 0.4} 140) scale(${1 + push * 0.02})`}><circle r={19} fill={G.red} stroke="#fff" strokeWidth={4} /><path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g></svg>
      {pill('SUSAH NAK', 38, G.ink, p)}{pill('MEMBUANG', 39, G.red, usePop(T(14.58)))}
    </div></Beat>;
};

/** 2. Raya: baju dah siap, perut belum. */
const Raya: React.FC = () => {
  const f = useCurrentFrame(), a = T(4.24), r = T(5.38), s = usePop(a), m = usePop(T(4.98));
  const sw = Math.sin((f - a) / 9) * 5;
  const ketupat = (x: number, d: number) => { const k = ease(f, r + d, r + d + 12); return <svg key={x} width={190} height={420} viewBox="0 0 190 420" style={abs(x, 180 - (1 - k) * 560, {transform: `rotate(${Math.sin((f + d * 5) / 10) * 6}deg)`, transformOrigin: '50% 0%'})}>
    <path d="M95 0 V190" stroke={G.green} strokeWidth={5} />
    <g transform="translate(95 265) rotate(45)">{[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => <rect key={`${i}${j}`} x={-58 + i * 29} y={-58 + j * 29} width={28} height={28} rx={4} fill={(i + j) % 2 ? G.lime : G.green} />))}</g>
    <path d="M85 340 L70 412 M105 340 L120 412" stroke={G.green} strokeWidth={9} strokeLinecap="round" /></svg>; };
  return <Scene from={a} to={END(6.68)}>
    {ketupat(60, 0)}{ketupat(750, 5)}
    <svg width={520} height={600} viewBox="0 0 260 300" style={abs(240, 480, {transform: `scale(${s}) rotate(${sw}deg)`, transformOrigin: '50% 0%', filter: 'drop-shadow(0 18px 22px rgba(18,56,28,.3))'})}>
      <path d="M130 34 C130 16 148 18 145 6 C142 -4 126 -2 126 8 M130 34 L70 64 M130 34 L190 64" fill="none" stroke={G.ink} strokeWidth={6} strokeLinecap="round" />
      <path d="M104 50 H156 L196 66 L250 190 L214 206 L190 150 V270 H70 V150 L46 206 L10 190 L64 66 Z" fill={G.pink} stroke={G.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M104 50 Q130 66 156 50 M130 58 V128" fill="none" stroke={G.ink} strokeWidth={5} />
      {[74, 92, 110].map((y) => <circle key={y} cx={130} cy={y} r={5} fill={C.yellow} />)}
      <path d="M70 200 H190 V246 H70 Z" fill={C.yellow} stroke={G.ink} strokeWidth={5} /><path d="M70 223 L85 205 L100 223 L115 205 L130 223 L145 205 L160 223 L175 205 L190 223" fill="none" stroke={G.ink} strokeWidth={4} /></svg>
    <svg width={130} height={130} viewBox="0 0 100 100" style={abs(435, 300, {transform: `scale(${m}) rotate(${(1 - m) * -90}deg)`})}><path d="M62 8 A42 42 0 1 0 92 66 A34 34 0 1 1 62 8 Z" fill={C.yellow} stroke={G.ink} strokeWidth={4} /><path d="M76 24 l5 11 12 1 -9 8 3 12 -11 -6 -10 6 2 -12 -8 -8 11 -1 Z" fill={C.yellow} stroke={G.ink} strokeWidth={3} /></svg>
    <Title at={r} y={1120} size={78} color={G.ink}>BAJU RAYA DAH SIAP</Title>
    <Title at={T(5.75)} y={1212} size={62} color={G.pink}>PERUT PUN KENA READY</Title>
  </Scene>;
};

/** 3. Bahan utama, dari poster Kitsui. Kotak di tengah tak ditindih apa-apa. */
const Isi: React.FC = () => {
  const f = useCurrentFrame(), a = T(10.04), p = usePop(a, 12, 180);
  const Ring = ({x, y, at, img, t}: {x: number; y: number; at: number; img: string; t: string}) => { const k = usePop(at, 12, 230); return <div style={abs(x, y, {width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${k})`, opacity: Math.min(1, k * 2)})}>
    <Img src={ad(img)} style={{width: 232, height: 232, borderRadius: 130, border: `8px solid ${G.green}`, boxShadow: shadow}} /><span style={{...font(38, 92, 850), color: G.ink, lineHeight: 1.02, textAlign: 'center', whiteSpace: 'pre'}}>{t}</span></div>; };
  return <Scene from={a} to={T(12.34)}>
    <Title at={a} y={280} size={76}>FORMULA 2-DALAM-1</Title>
    <Title at={a + 5} y={375} size={54} color={G.pink}>Prebiotik + Probiotik</Title>
    <Img src={ad('kotak.png')} style={abs(333, 590, {width: 334, transform: `translateY(${(1 - p) * 300 + Math.sin(f / 14) * 6}px) scale(${0.7 + 0.3 * p})`, filter: 'drop-shadow(0 22px 26px rgba(18,56,28,.35))'})} />
    <Ring x={66} y={480} at={T(10.3)} img="probiotik.png" t="Probiotik" />
    <Ring x={674} y={480} at={T(10.6)} img="prebiotik.png" t={'Prebiotik\n(Inulin)'} />
    <Ring x={66} y={890} at={T(11.4)} img="buah.png" t={'Buah &\nsayur'} />
    <Ring x={674} y={890} at={T(11.65)} img="dextrin.png" t={'Resistant\nDextrin'} />
  </Scene>;
};

/** 4. Meter kenyang, menegak di dinding kosong. */
const Meter: React.FC = () => {
  const f = useCurrentFrame(), a = T(12.45), b = T(12.95), e = T(13.55), p = usePop(a), k = ease(f, b, e);
  return <Beat from={a} to={END(13.84)}>
    <div style={abs(80, 262, {width: 134, height: 360, borderRadius: 67, background: '#fff', border: `7px solid ${G.ink}`, boxSizing: 'border-box', overflow: 'hidden', boxShadow: shadow, transform: `scale(${p})`, transformOrigin: '50% 100%'})}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${10 + 90 * k}%`, background: `linear-gradient(0deg, ${G.green}, ${G.lime})`}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{...font(58, 90, 900), color: G.ink, transform: 'rotate(-90deg)'}}>KENYANG</span></div>
    </div></Beat>;
};

/** 5. Tak pahit -> rasa epal -> 9 buah & sayur. */
const Pahit: React.FC = () => {
  const f = useCurrentFrame(), a = T(19.16), x = ease(f, T(19.45), T(19.45) + 6), p = usePop(a);
  return <Beat from={a} to={T(19.9)}>
    <div style={abs(70, 400, {...font(70, 82, 900), background: '#fff', color: G.ink, padding: '16px 16px 10px', borderRadius: 16, boxShadow: shadow, transform: `scale(${p}) rotate(-4deg)`})}>PAHIT
      <div style={{position: 'absolute', left: 8, top: 42, height: 12, width: `calc(${x * 100}% - 16px)`, background: G.red, borderRadius: 8, transform: 'rotate(-6deg)'}} /></div></Beat>;
};
const Epal: React.FC = () => {
  const f = useCurrentFrame(), a = T(19.9), b = T(21.2), p = usePop(a, 13, 170), e = usePop(a + 5, 10, 200), q = usePop(b, 13, 190);
  const n = Math.round(ease(f, b + 2, b + 20, 1, 9));
  return <>
    <Scene from={a} to={b}>
      <Title at={a} y={270} size={126} wdth={100}>RASA EPAL</Title><Title at={a + 4} y={400} size={126} wdth={100}>SEGAR</Title>
      <div style={abs(250, 590, {width: 500, height: 680, borderRadius: 48, overflow: 'hidden', border: '10px solid #fff', boxSizing: 'border-box', boxShadow: shadow, transform: `translateY(${(1 - p) * 400}px)`})}><Img src={ad('minum.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
      <Img src={ad('epal.png')} style={abs(50, 1000, {width: 240, transform: `scale(${e}) rotate(${-12 + Math.sin(f / 10) * 5}deg)`})} />
      <Img src={ad('epal.png')} style={abs(735, 560, {width: 190, transform: `scale(${e}) rotate(${16 - Math.sin(f / 10) * 5}deg)`})} />
    </Scene>
    <Scene from={b} to={T(22.42)}>
      <div style={mid(270, {gap: 26, transform: `scale(${q})`})}><span style={{...font(260, 100, 900), color: G.pink, width: 170, textAlign: 'center'}}>{n}</span><span style={{...font(104, 95, 900), color: G.green, lineHeight: 1.02, whiteSpace: 'pre'}}>{'BUAH &\nSAYUR'}</span></div>
      <Img src={ad('buah.png')} style={abs(170, 590, {width: 660, height: 660, borderRadius: 330, border: '14px solid #fff', boxSizing: 'border-box', boxShadow: shadow, transform: `scale(${q}) rotate(${interpolate(f, [b, b + 40], [-10, 4])}deg)`})} />
    </Scene></>;
};

/** 6. Bancuh: air kosong ya, air panas tidak. */
const Bancuh: React.FC = () => {
  const f = useCurrentFrame(), a = T(25.14), mix = T(25.7), ok = T(25.88), no = T(26.78), hot = T(27.08);
  const p = usePop(a), k = ease(f, mix, mix + 16), bad = f >= no, h = usePop(no, 11, 230), o = usePop(ok), xk = usePop(hot, 10, 260);
  const wave = Math.sin(f / 3) * 5;
  return <Scene from={a} to={END(27.56)}>
    {!bad && <>
      <Title at={a} y={285} size={80} color={G.ink}>1 SACHET, BANCUH</Title>
      <div style={{transform: `translateY(${(1 - p) * -120}px)`}}>
        <svg width={620} height={820} viewBox="0 0 310 410" style={abs(190, 410)}>
          <defs><clipPath id="gl"><path d="M72 130 L90 388 Q91 398 102 398 H208 Q219 398 220 388 L238 130 Z" /></clipPath></defs>
          <g clipPath="url(#gl)"><rect x={60} y={190} width={190} height={220} fill="#CFEBF7" /><rect x={60} y={190} width={190} height={220} fill="#7CBF3A" opacity={k} />
            <path d={`M60 ${192 + wave} Q108 ${180 - wave} 155 ${192 + wave} T250 ${192 - wave} V204 H60 Z`} fill={k > 0.5 ? '#A6D96A' : '#E6F6FC'} />
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={100 + i * 22} cy={390 - ((f * 5 + i * 37) % 190)} r={4 + (i % 3) * 2} fill="#fff" opacity={0.6} />)}</g>
          <path d="M72 130 L90 388 Q91 398 102 398 H208 Q219 398 220 388 L238 130" fill="none" stroke={G.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          {f < mix + 14 && [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={150 + ((i * 13) % 22)} cy={92 + ((f * 9 + i * 19) % 100)} r={4} fill={G.lime} />)}
          <g transform={`translate(${f > mix + 14 ? ease(f, mix + 14, mix + 24, 0, 220) : 0} 0) rotate(${ease(f, a + 3, a + 12, 0, 38)} 215 40)`}><rect x={195} y={-20} width={40} height={108} rx={4} fill="#5DB52A" stroke={G.ink} strokeWidth={5} /><path d="M195 -6 H235 M195 74 H235" stroke={G.ink} strokeWidth={3} /></g>
        </svg></div>
      {f >= ok && <div style={mid(1205, {transform: `scale(${o})`})}><span style={{...font(70, 98, 900), background: G.green, color: '#fff', padding: '14px 28px 8px', borderRadius: 18, boxShadow: shadow}}>✓ AIR KOSONG</span></div>}
    </>}
    {bad && <div style={{transform: `scale(${0.8 + 0.2 * h})`, transformOrigin: '500px 760px'}}>
      <div style={mid(275, {...font(150, 100, 900), color: G.red})}>JANGAN</div>
      <svg width={620} height={720} viewBox="0 0 310 360" style={abs(190, 440)}>
        {[0, 1, 2].map((i) => <path key={i} d={`M${100 + i * 45} 104 q-16 -18 0 -36 t0 -36`} fill="none" stroke={G.red} strokeWidth={9} strokeLinecap="round" opacity={0.45 + 0.45 * Math.sin(f / 3 + i)} transform={`translate(0 ${-((f * 1.2 + i * 6) % 14)})`} />)}
        <path d="M62 124 H228 V250 Q228 320 160 320 H130 Q62 320 62 250 Z" fill="#fff" stroke={G.ink} strokeWidth={8} /><path d="M228 150 H250 Q280 150 280 186 T250 222 H228" fill="none" stroke={G.ink} strokeWidth={10} />
        <path d="M72 150 H218 V250 Q218 310 160 310 H130 Q72 310 72 250 Z" fill="#F58A5B" />
        {f >= hot && <g transform={`translate(145 215) scale(${interpolate(xk, [0, 1], [2, 1])})`} opacity={Math.min(1, xk * 2)}><path d="M-105 -105 L105 105 M105 -105 L-105 105" stroke="#fff" strokeWidth={40} strokeLinecap="round" /><path d="M-105 -105 L105 105 M105 -105 L-105 105" stroke={G.red} strokeWidth={26} strokeLinecap="round" /></g>}
      </svg></div>}
  </Scene>;
};

/** 7. Kiraan kotak. Footage penuh skrin: semua di bawah kotak yang dipegang. */
const Mini: React.FC<{at: number}> = ({at}) => { const k = usePop(at, 11, 230); return <Img src={ad('kotak.png')} style={{height: 112, filter: "drop-shadow(0 2px 5px rgba(18,56,28,.45))", transform: `scale(${k})`}} />; };
const Kotak: React.FC = () => {
  const f = useCurrentFrame(), d = T(27.95), a = T(29.7), b = T(31.95), c = T(33.74), p = usePop(a), q = usePop(b);
  const pill: React.CSSProperties = {display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,.96)', borderRadius: 30, padding: '8px 30px', height: 128, boxSizing: 'border-box', boxShadow: shadow, color: G.ink};
  return <>
    <Scene from={d} to={T(28.61)}>
      <Title at={d - 3} y={380} size={120} color={G.ink}>1 SACHET</Title><Title at={d - 1} y={505} size={120}>SEHARI</Title>
      <div style={mid(760, {gap: 14})}>{['I', 'S', 'R', 'K', 'J', 'S', 'A'].map((h, i) => <div key={i} style={{width: 108, height: 190, borderRadius: 22, background: '#fff', border: `5px solid ${G.green}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: shadow}}>
        <span style={{...font(52, 95, 900), color: G.ink}}>{h}</span><svg width={60} height={60} viewBox="0 0 60 60" style={{transform: `scale(${ease(f, d + 1 + i * 2, d + 5 + i * 2)})`}}><circle cx={30} cy={30} r={29} fill={G.green} /><path d="M16 31 L26 41 L45 20" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg></div>)}</div>
    </Scene>
    <Beat from={a} to={b}><div style={mid(1190, {transform: `scale(${p})`})}><div style={pill}><Mini at={a} /><span style={font(54, 92, 900)}>= BEBERAPA HARI</span></div></div></Beat>
    <Beat from={b} to={T(34.5)}><div style={mid(1190, {transform: `scale(${q})`})}><div style={pill}>
      {f < c ? <><span style={font(62, 95, 900)}>1 BULAN</span><div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 30px)', gap: 7}}>{Array.from({length: 30}, (_, i) => <div key={i} style={{width: 30, height: 26, borderRadius: 6, background: i < ease(f, b, c - 12, 0, 30) ? G.green : '#D5E6C4'}} />)}</div></>
        : <><Mini at={c} /><Mini at={c + 4} /><Mini at={c + 8} /><span style={font(68, 95, 900)}>2-3 KOTAK</span></>}
    </div></div></Beat></>;
};

/** 8. Offer dan beg kuning. */
const Cta: React.FC = () => {
  const f = useCurrentFrame(), a = T(34.8), b = T(37.7), p = usePop(a, 11, 240), q = usePop(b, 9, 200);
  const hop = f > b + 12 ? Math.abs(Math.sin((f - b - 12) / 5)) * -18 : 0;
  return <>
    <Beat from={a} to={b}>
      <div style={mid(1222, {transform: `scale(${interpolate(p, [0, 1], [1.5, 1])}) `, opacity: Math.min(1, p * 2)})}><span style={{...font(54, 100, 900), background: G.pink, color: '#fff', padding: "8px 24px 4px", borderRadius: 14, boxShadow: shadow}}>OFFER HARI INI</span></div>
      <div style={mid(1290)}><span style={{...font(28, 95, 700), background: G.ink, color: '#fff', padding: '8px 16px 6px', borderRadius: 10}}>Ikut promosi semasa, harga boleh berubah</span></div></Beat>
    <Beat from={b} to={99999}>
      <svg width={118} height={130} viewBox="0 0 210 230" style={abs(165, 1188, {transform: `translateY(${hop * 0.5}px) scale(${Math.min(1.04, q)})`, transformOrigin: 'center bottom', filter: 'drop-shadow(0 12px 18px rgba(18,56,28,.4))'})}>
        <path d="M68 84 V58 A37 37 0 0 1 142 58 V84" fill="none" stroke={G.ink} strokeWidth={13} strokeLinecap="round" /><path d="M24 74 H186 L200 218 H10 Z" fill={C.yellow} stroke={G.ink} strokeWidth={9} strokeLinejoin="round" /><path d="M68 122 A37 37 0 0 0 142 122" fill="none" stroke={G.ink} strokeWidth={11} strokeLinecap="round" /></svg>
      <div style={abs(305, 1212, {...font(76, 95, 900), background: C.yellow, color: G.ink, padding: '12px 20px 8px', borderRadius: 14, boxShadow: shadow, transform: `scale(${Math.min(1.04, usePop(b + 2))})`, transformOrigin: 'left center'})}>TEKAN BEG NI</div></Beat></>;
};

const Beats: React.FC = () => <><Hook /><Raya /><Isi /><Meter /><Pahit /><Epal /><Bancuh /><Kotak /><Cta /></>;

const sfx: Sfx[] = [
  ['m2903', 3, 0.91, 0.3], ['m2364', T(16.2), 0.01, 0.3], ['m2350', T(18.12), 0.46, 0.22],
  ['m1490', T(4.24), 0.71, 0.3], ['m2358', T(4.98), 0.03, 0.26], ['m1489', T(5.4), 0.71, 0.26],
  ['m3005', T(7.48), 0.03, 0.24], ['m1492', T(8.5), 1.08, 0.24],
  ['m1490', T(10.04), 0.71, 0.3], ['m3005', T(10.3), 0.03, 0.28], ['m3005', T(10.6), 0.03, 0.28], ['m3005', T(11.4), 0.03, 0.28], ['m3005', T(11.65), 0.03, 0.28],
  ['m1489', T(13.2), 0.71, 0.3], ['ding', T(13.7), 0.15, 0.18],
  ['m1485', T(19.5), 0.14, 0.24], ['m1490', T(19.9), 0.71, 0.3], ['m2350', T(20.2), 0.46, 0.2], ['m1490', T(21.2), 0.71, 0.28], ['m2358', T(21.9), 0.03, 0.28],
  ['m1489', T(25.14), 0.71, 0.3], ['m2568', T(25.9), 0, 0.34], ['m2356', T(26.78), 0.05, 0.22], ['m1485', T(27.1), 0.14, 0.3],
  ['m2358', T(27.95), 0.03, 0.28], ['m1490', T(29.7), 0.71, 0.24], ['m1120', T(31.95), 0.1, 0.4],
  ['m2358', T(33.76), 0.03, 0.28], ['m2358', T(33.9), 0.03, 0.28], ['m2358', T(34.04), 0.03, 0.3],
  ['m2903', T(34.85), 0.91, 0.28], ['m2364', T(37.7), 0.01, 0.3], ['ding', T(38.4), 0.15, 0.2],
];

export const video: VideoDef = {id: 'belloss-fiber', edit, Beats, sfx, Clip, capPos, theme: {ink: G.ink, key: C.yellow, shade: "transparent"}};
