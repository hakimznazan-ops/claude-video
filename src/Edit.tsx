import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, EditData, SAFE, VideoDef, ease, font} from './lib';

// Punch-in selang-seli supaya jump cut nampak sengaja. Paksi di atas supaya muka tak terpotong.
const ZOOM = [1, 1.06];
const Clip: React.FC<{v: VideoDef; i: number; dur: number}> = ({v, i, dur}) => {
  const f = useCurrentFrame(), s = v.edit.segs[i];
  const z = (v.zoom?.[i] ?? ZOOM[i % 2]) + interpolate(f, [0, dur], [0, 0.025]);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 0%'}}>
    <OffthreadVideo muted src={staticFile(`media/${v.id}/talk.mp4`)} trimBefore={Math.round(s.src * v.edit.fps)} style={{width: '100%', height: '100%', filter: 'contrast(1.04) saturate(1.08)'}} />
  </AbsoluteFill>;
};

const Captions: React.FC<{edit: EditData; ink: string; hi: string; pos?: VideoDef['capPos']}> = ({edit, ink, hi, pos}) => {
  const f = useCurrentFrame();
  const i = edit.caps.findIndex((c, k) => f >= Math.floor(c[0].fr) && f < Math.floor(edit.caps[k + 1]?.[0].fr ?? edit.total));
  if (i < 0) return null;
  const c = edit.caps[i], a = Math.floor(c[0].fr);
  if (f > c[c.length - 1].to + 14) return null;
  const k = ease(f, a, a + 5), at = pos?.(c[0].fr) ?? null, size = at?.size ?? 70;
  const box: React.CSSProperties = at ? {left: at.left, top: at.top, flexDirection: at.stack ? 'column' : 'row', alignItems: at.stack ? 'flex-start' : 'center'} : {left: SAFE.left, right: SAFE.right, top: 1330, height: 100, justifyContent: 'center', alignItems: 'center'};
  return <div style={{position: 'absolute', display: 'flex', gap: size * 0.257, ...box, transform: `translateY(${(1 - k) * 18}px) scale(${0.94 + 0.06 * k})`}}>
    {c.map((w, n) => {
      const said = f >= Math.floor(w.fr);
      return <span key={n} style={{...font(size, 92, 850), color: w.key && said ? hi : '#fff', opacity: said ? 1 : 0.55, WebkitTextStroke: `${Math.round(size * 0.171)}px ${ink}`, paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.45)'}}>{w.t}</span>;
    })}
  </div>;
};

export const Edit: React.FC<{v: VideoDef; guides?: boolean}> = ({v, guides}) => {
  const mv = v.musicVolume ?? 0.2, t = v.theme ?? {ink: C.ink, key: C.yellow, shade: 'rgba(30,8,16,.38)'};
  return <AbsoluteFill style={{background: '#000'}}>
  {v.edit.segs.map((s, i) => <Sequence key={i} from={s.from_} durationInFrames={s.dur} premountFor={15}>{v.Clip ? <v.Clip i={i} dur={s.dur} /> : <Clip v={v} i={i} dur={s.dur} />}</Sequence>)}
  <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 55%, ${t.shade} 80%)`}} />
  <v.Beats /><Captions edit={v.edit} ink={t.ink} hi={t.key} pos={v.capPos} />
  <Audio src={staticFile(`media/${v.id}/voice.wav`)} />
  <Audio src={staticFile(`media/${v.id}/music.wav`)} volume={(f) => interpolate(f, [0, 10, v.edit.total - 14, v.edit.total], [0.6 * mv, mv, mv, 0], {extrapolateRight: 'clamp'})} />
  {v.sfx.map(([n, hit, peak, vol], i) => {
    const st = hit - Math.round(peak * 30);
    return <Sequence key={i} from={Math.max(0, st)} durationInFrames={90} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} trimBefore={Math.max(0, -st)} volume={vol} /></Sequence>;
  })}
  {guides && <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom, border: '4px dashed cyan'}} />}
</AbsoluteFill>;
};
