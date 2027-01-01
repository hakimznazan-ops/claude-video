import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, EditData, SAFE, Shot, VideoDef, ease, font} from './lib';

// Punch-in selang-seli supaya jump cut nampak sengaja. Paksi di atas supaya muka tak terpotong.
const ZOOM = [1, 1.06];
const Clip: React.FC<{v: VideoDef; i: number; dur: number}> = ({v, i, dur}) => {
  const f = useCurrentFrame(), s = v.edit.segs[i];
  const z = (v.zoom?.[i] ?? ZOOM[i % 2]) + interpolate(f, [0, dur], [0, 0.025]);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 0%'}}>
    <OffthreadVideo muted src={staticFile(`media/${v.id}/talk.mp4`)} trimBefore={Math.round(s.src * v.edit.fps)} style={{width: '100%', height: '100%', filter: 'contrast(1.04) saturate(1.08)'}} />
  </AbsoluteFill>;
};

const ShotClip: React.FC<{v: VideoDef; s: Shot}> = ({v, s}) => {
  const f = useCurrentFrame();
  const z = (s.zoom ?? 1) + interpolate(f, [0, s.to - s.from], [0, s.push ?? 0.03]) + (s.punch ? ease(f, 0, 7, 0.12, 0) : 0);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${s.ox ?? 50}% ${s.oy ?? 0}%`}}>
    {(s.down ? [true, false] : [false]).map((mirror) => <OffthreadVideo key={String(mirror)} muted src={staticFile(`media/${v.id}/talk.mp4`)} trimBefore={Math.round(s.src * v.edit.fps)} playbackRate={s.rate ?? 1} style={{position: 'absolute', left: 0, top: mirror ? s.down! - 1908 : s.down ?? 0, clipPath: s.down && !mirror ? 'inset(6px 0 0 0)' : undefined, width: '100%', height: '100%', transform: `scale(${s.flip ? -1 : 1}, ${mirror ? -1 : 1})`, filter: 'contrast(1.06) saturate(1.1)'}} />)}
  </AbsoluteFill>;
};

const Captions: React.FC<{v: VideoDef}> = ({v}) => {
  const {edit} = v, size = v.capSize ?? 70;
  const f = useCurrentFrame();
  const i = edit.caps.findIndex((c, k) => f >= Math.floor(c[0].fr) && f < Math.floor(edit.caps[k + 1]?.[0].fr ?? edit.total));
  if (i < 0) return null;
  const c = edit.caps[i], a = Math.floor(c[0].fr);
  if (f > c[c.length - 1].to + 14) return null;
  const top = v.capY ? v.capY(f) : 1330;
  if (top === null) return null;
  const k = ease(f, a, a + 5);
  return <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top, height: size + 30, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: (size * 18) / 70, transform: `translateY(${(1 - k) * 18}px) scale(${0.94 + 0.06 * k})`}}>
    {c.map((w, n) => {
      const said = f >= Math.floor(w.fr);
      return <span key={n} style={{...font(size, 92, 850), color: w.key && said ? C.yellow : '#fff', opacity: said ? 1 : 0.55, WebkitTextStroke: `${(size * 12) / 70}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.45)'}}>{w.t}</span>;
    })}
  </div>;
};

export const Edit: React.FC<{v: VideoDef; guides?: boolean; bare?: boolean}> = ({v, guides, bare}) => {
  const mv = v.musicVolume ?? 0.2;
  return <AbsoluteFill style={{background: '#000'}}>
  {v.shots ? v.shots.map((s, i) => <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} premountFor={15}><ShotClip v={v} s={s} /></Sequence>) : v.edit.segs.map((s, i) => <Sequence key={i} from={s.from_} durationInFrames={s.dur} premountFor={15}><Clip v={v} i={i} dur={s.dur} /></Sequence>)}
  <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 55%, rgba(30,8,16,.38) 80%)'}} />
  {!bare && <><v.Beats /><Captions v={v} /></>}
  <Audio src={staticFile(`media/${v.id}/voice.wav`)} />
  <Audio src={staticFile(`media/${v.id}/music.wav`)} volume={(f) => interpolate(f, [0, 10, v.edit.total - 14, v.edit.total], [0.6 * mv, mv, mv, 0], {extrapolateRight: 'clamp'})} />
  {v.sfx.map(([n, hit, peak, vol], i) => {
    const st = hit - Math.round(peak * 30);
    return <Sequence key={i} from={Math.max(0, st)} durationInFrames={90} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} trimBefore={Math.max(0, -st)} volume={vol} /></Sequence>;
  })}
  {guides && <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom, border: '4px dashed cyan'}} />}
</AbsoluteFill>;
};
