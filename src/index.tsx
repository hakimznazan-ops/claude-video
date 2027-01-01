import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Edit} from './Edit';
import {VIDEOS} from './videos';

const comps = VIDEOS.map((v) => ({v, Comp: ({guides, bare}: {guides: boolean; bare?: boolean}) => <Edit v={v} guides={guides} bare={bare} />}));
registerRoot(() => <>{comps.map(({v, Comp}) => (
  <Composition key={v.id} id={v.id} component={Comp} width={1080} height={1920} fps={v.edit.fps} durationInFrames={v.edit.total} defaultProps={{guides: false}} />
))}</>);
