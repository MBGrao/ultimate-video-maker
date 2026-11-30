import React from 'react';
import {Composition, Still} from 'remotion';
import {Main, MainV} from './Main';
import {Social} from './Social';
import {DURATION, FPS} from './brand';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DeckAd16x9" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="DeckAd9x16" component={MainV} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} />
    <Still id="Social" component={Social} width={1280} height={640} />
  </>
);
