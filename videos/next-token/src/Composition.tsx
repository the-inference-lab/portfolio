import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { StageChrome } from './components/StageChrome';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Tokenization } from './scenes/Scene2Tokenization';
import { Scene3Embeddings } from './scenes/Scene3Embeddings';
import { Scene4Attention } from './scenes/Scene4Attention';
import { Scene5FFN } from './scenes/Scene5FFN';
import { Scene6Softmax } from './scenes/Scene6Softmax';
import { Scene7LoopEnd } from './scenes/Scene7LoopEnd';
import { COLORS, SCENES } from './theme';

export const NextTokenExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.paper }}>
      <Audio src={staticFile('soundtrack.mp3')} volume={0.85} />

      <Sequence from={SCENES[0].start} durationInFrames={SCENES[0].duration} name="01 · The Prompt">
        <Scene1Hook />
      </Sequence>
      <Sequence from={SCENES[1].start} durationInFrames={SCENES[1].duration} name="02 · Tokenization">
        <Scene2Tokenization />
      </Sequence>
      <Sequence from={SCENES[2].start} durationInFrames={SCENES[2].duration} name="03 · Embeddings & RoPE">
        <Scene3Embeddings />
      </Sequence>
      <Sequence from={SCENES[3].start} durationInFrames={SCENES[3].duration} name="04 · Causal Attention">
        <Scene4Attention />
      </Sequence>
      <Sequence from={SCENES[4].start} durationInFrames={SCENES[4].duration} name="05 · Residual & FFN">
        <Scene5FFN />
      </Sequence>
      <Sequence from={SCENES[5].start} durationInFrames={SCENES[5].duration} name="06 · Unembed & Softmax">
        <Scene6Softmax />
      </Sequence>
      <Sequence from={SCENES[6].start} durationInFrames={SCENES[6].duration} name="07 · Decode & Loop">
        <Scene7LoopEnd />
      </Sequence>

      <StageChrome />
    </AbsoluteFill>
  );
};
