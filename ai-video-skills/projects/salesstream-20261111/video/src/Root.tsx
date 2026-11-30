import React from 'react';
import {Composition} from 'remotion';
import {Main} from './scenes';
import {DURATION, FPS} from './brand';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SalesStream9x16" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="SalesStream16x9" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
