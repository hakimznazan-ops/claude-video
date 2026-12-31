import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, continueRender, delayRender, staticFile} from 'remotion';
import edit from './edit.json';

export const EDIT = edit;
/** Masa dalam footage asal (saat) -> frame dalam edit. */
export const T = (src: number) => {
  const s = edit.segs.find((g) => src >= g.src - 0.001 && src <= g.src + g.dur / edit.fps + 0.001);
  if (!s) throw new Error(`Masa ${src}s telah dipotong`);
  return Math.round(s.from_ + (src - s.src) * edit.fps);
};

// Warna diambil dari shot: kemeja maroon, singlet putih, beg kuning.
export const C = {ink: '#2A1018', maroon: '#6E2F40', paper: '#FBF6EE', yellow: '#FFCB1F', red: '#E8432E'};
// Kesatuan safe zone TikTok + IG Reels pada 1080x1920.
export const SAFE = {left: 70, right: 150, top: 250, bottom: 480};

if (typeof document !== 'undefined') {
  const h = delayRender('font');
  const f = new FontFace('Archivo', `url(${staticFile('fonts/Archivo.ttf')})`, {weight: '100 900', stretch: '62% 125%'});
  f.load().then(() => { document.fonts.add(f); continueRender(h); });
}
export const font = (size: number, wdth = 100, wght = 800): React.CSSProperties => ({
  fontFamily: 'Archivo', fontSize: size, lineHeight: 1, fontWeight: wght, fontStretch: `${wdth}%`,
  fontVariationSettings: `"wdth" ${wdth}, "wght" ${wght}`, whiteSpace: 'nowrap',
});

export const usePop = (at: number, damping = 14, stiffness = 210) =>
  spring({frame: useCurrentFrame() - at, fps: 30, config: {damping, stiffness, mass: 0.7}});
export const ease = (f: number, a: number, b: number, x = 0, y = 1) =>
  interpolate(f, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.9, 0.2, 1)});

/** Papar anak antara dua frame, dengan keluar pantas. */
export const Beat: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = ease(f, to - 5, to, 1, 0);
  return <div style={{position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - o) * 24}px)`}}>{children}</div>;
};

export const Tee: React.FC<{fill: string; stroke: string; w: number; sw?: number; style?: React.CSSProperties}> = ({fill, stroke, w, sw = 5, style}) => (
  <svg width={w} height={w} viewBox="0 0 200 200" style={style}>
    <path d="M70 22 C80 40 120 40 130 22 L158 32 L190 78 L162 96 L150 80 L150 180 L50 180 L50 80 L38 96 L10 78 L42 32 Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
  </svg>
);
export const Singlet: React.FC<{fill: string; stroke: string; w: number; sw?: number; dash?: string; style?: React.CSSProperties}> = ({fill, stroke, w, sw = 5, dash, style}) => (
  <svg width={w} height={w} viewBox="0 0 200 200" style={style}>
    <path d="M66 20 L82 20 C82 78 118 78 118 20 L134 20 C132 62 138 82 152 92 L150 180 L50 180 L48 92 C62 82 68 62 66 20 Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />
  </svg>
);
