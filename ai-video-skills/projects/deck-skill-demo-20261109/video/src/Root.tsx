import React from 'react';
import {Composition, Still} from 'remotion';
import {Main} from './Main';
import {Social} from './Social';
import {DURATION, FPS, H, W} from './brand';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DeckDemo" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={W} height={H} />
    <Still id="Social" component={Social} width={1280} height={640} />
  </>
);
