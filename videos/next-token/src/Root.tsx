import React from 'react';
import { Composition } from 'remotion';
import { NextTokenExplainer } from './Composition';
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="NextTokenExplainer"
      component={NextTokenExplainer}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
