import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Beats, Flash} from './beats';
import {C, EDIT, SAFE, T, ease, font} from './lib';

// Punch-in selang-seli supaya jump cut nampak sengaja. Paksi di atas supaya muka tak terpotong.
const ZOOM = [1.05, 1, 1, 1.07, 1, 1.09, 1, 1.05, 1, 1.06, 1.07, 1, 1.06, 1.12, 1.03, 1];
const Clip: React.FC<{i: number; dur: number}> = ({i, dur}) => {
  const f = useCurrentFrame(), s = EDIT.segs[i];
  const z = ZOOM[i] + interpolate(f, [0, dur], [0, 0.025]);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 0%'}}>
    <OffthreadVideo muted src={staticFile('media/talk.mp4')} trimBefore={Math.round(s.src * EDIT.fps)} style={{width: '100%', height: '100%', filter: 'contrast(1.04) saturate(1.08)'}} />
  </AbsoluteFill>;
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const i = EDIT.caps.findIndex((c, k) => f >= Math.floor(c[0].fr) && f < Math.floor(EDIT.caps[k + 1]?.[0].fr ?? EDIT.total));
  if (i < 0) return null;
  const c = EDIT.caps[i], a = Math.floor(c[0].fr);
  if (f > c[c.length - 1].to + 14) return null;
  const k = ease(f, a, a + 5);
  return <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: 1330, height: 100, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, transform: `translateY(${(1 - k) * 18}px) scale(${0.94 + 0.06 * k})`}}>
    {c.map((w, n) => {
      const said = f >= Math.floor(w.fr);
      return <span key={n} style={{...font(70, 92, 850), color: w.key && said ? C.yellow : '#fff', opacity: said ? 1 : 0.55, WebkitTextStroke: `12px ${C.ink}`, paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.45)'}}>{w.t}</span>;
    })}
  </div>;
};

// [fail, frame hentakan, saat puncak dalam fail, volume]
const SFX: [string, number, number, number][] = [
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

export const Main: React.FC<{guides?: boolean}> = ({guides}) => <AbsoluteFill style={{background: '#000'}}>
  {EDIT.segs.map((s, i) => <Sequence key={i} from={s.from_} durationInFrames={s.dur} premountFor={15}><Clip i={i} dur={s.dur} /></Sequence>)}
  <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 55%, rgba(30,8,16,.38) 80%)'}} />
  <Beats /><Flash /><Captions />
  <Audio src={staticFile('media/voice.wav')} />
  <Audio src={staticFile('media/music.wav')} volume={(f) => interpolate(f, [0, 10, EDIT.total - 14, EDIT.total], [0.12, 0.2, 0.2, 0], {extrapolateRight: 'clamp'})} />
  {SFX.map(([n, hit, peak, v], i) => {
    const st = hit - Math.round(peak * 30);
    return <Sequence key={i} from={Math.max(0, st)} durationInFrames={90} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} trimBefore={Math.max(0, -st)} volume={v} /></Sequence>;
  })}
  {guides && <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom, border: '4px dashed cyan'}} />}
</AbsoluteFill>;
