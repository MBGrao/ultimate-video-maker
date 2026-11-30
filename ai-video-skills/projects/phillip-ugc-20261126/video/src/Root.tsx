import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, Main} from './scenes';

export const RemotionRoot: React.FC = () => <Composition id="PhillipUGC" component={Main} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} />;
