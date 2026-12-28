import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const PROMPT = 'The bank approved the ';

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Typewriter reveal of "The bank approved the " between frames 18 and 92
  const charsVisible = Math.floor(
    interpolate(frame, [18, 92], [0, PROMPT.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typedText = PROMPT.slice(0, charsVisible);

  // "loan" briefly flickers into the blank (frames 128..178), then dissolves into "?"
  const loanOpacity = interpolate(frame, [126, 144, 174, 192], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const questionOpacity = interpolate(frame, [188, 206], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const caretOpacity = frame < 126 ? (Math.floor(frame / 12) % 2 === 0 ? 1 : 0.15) : 0;

  const eyebrowProgress = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const subProgress = spring({ frame: frame - 196, fps, config: { damping: 200 } });

  const exitOpacity = interpolate(frame, [246, 270], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.paper,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '120px 140px',
        fontFamily: FONTS.sans,
        opacity: exitOpacity,
      }}
    >
      <div style={{ maxWidth: 1480, width: '100%' }}>
        <p
          style={{
            margin: '0 0 28px',
            fontSize: 22,
            fontWeight: 650,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: COLORS.amberDeep,
            opacity: eyebrowProgress,
            translate: `0px ${(1 - eyebrowProgress) * 16}px`,
          }}
        >
          How Large Language Models Work
        </p>

        {/* Main Prompt Display */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            fontSize: 94,
            fontWeight: 560,
            letterSpacing: '-0.045em',
            lineHeight: 1.08,
            color: COLORS.ink,
          }}
        >
          <span>{typedText}</span>
          {frame < 126 && (
            <span
              style={{
                display: 'inline-block',
                width: 6,
                height: 82,
                marginLeft: 6,
                borderRadius: 3,
                background: COLORS.amber,
                opacity: caretOpacity,
                transform: 'translateY(8px)',
              }}
            />
          )}

          {frame >= 118 && (
            <span
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 230,
                height: 112,
                marginLeft: 10,
                padding: '0 26px',
                borderRadius: 18,
                background: COLORS.parchment,
                border: `2.5px dashed ${COLORS.amber}`,
                verticalAlign: 'baseline',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  color: COLORS.amberDeep,
                  opacity: loanOpacity,
                  scale: String(0.92 + 0.08 * loanOpacity),
                }}
              >
                loan
              </span>
              <span
                style={{
                  position: 'absolute',
                  color: COLORS.amber,
                  opacity: questionOpacity,
                  fontFamily: FONTS.mono,
                  fontWeight: 600,
                }}
              >
                ?
              </span>
            </span>
          )}
        </div>

        {/* Supporting insight */}
        <p
          style={{
            margin: '52px 0 0',
            maxWidth: '40ch',
            fontSize: 38,
            lineHeight: 1.42,
            letterSpacing: '-0.02em',
            color: COLORS.muted,
            opacity: subProgress,
            translate: `0px ${(1 - subProgress) * 22}px`,
          }}
        >
          “Loan” comes to mind in milliseconds. A transformer has to get there purely by{' '}
          <strong style={{ color: COLORS.ink, fontWeight: 620 }}>arithmetic</strong>.
        </p>
      </div>
    </AbsoluteFill>
  );
};
