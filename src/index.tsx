import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Main} from './Video';
import {EDIT} from './lib';
registerRoot(() => <Composition id="Main" component={Main} width={1080} height={1920} fps={EDIT.fps} durationInFrames={EDIT.total} defaultProps={{guides: false}} />);
