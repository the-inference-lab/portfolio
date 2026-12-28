import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const TOKENS = [
  { text: 'The', id: 12, note: 'Start of sentence' },
  { text: '·bank', id: 37, note: 'Leading space included' },
  { text: '·approved', id: 91, note: 'Single BPE merge' },
  { text: '·the', id: 8, note: 'Different ID than “The”' },
];

export const Scene2Tokenization: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 6, fps, config: { damping: 200 } });

  // Split animation: tokens separate into tactile tiles around frame 42
  const splitProgress = spring({ frame: frame - 42, fps, config: { damping: 18, stiffness: 110 } });

  // Callout appears around frame 185
  const noteIn = spring({ frame: frame - 185, fps, config: { damping: 200 } });

  const exitOpacity = interpolate(frame, [274, 300], [1, 0], {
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
        padding: '130px 120px 110px',
        fontFamily: FONTS.sans,
        opacity: exitOpacity,
      }}
    >
      <div style={{ width: '100%', maxWidth: 1560 }}>
        {/* Section Heading */}
        <div
          style={{
            marginBottom: 72,
            opacity: headerIn,
            translate: `0px ${(1 - headerIn) * 18}px`,
          }}
        >
          <p
            style={{
              margin: '0 0 12px',
              fontSize: 20,
              fontWeight: 650,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: COLORS.amberDeep,
            }}
          >
            Step 1 · Tokenization
          </p>
          <h2
            style={{
              margin: 0,
              fontSize: 72,
              fontWeight: 560,
              letterSpacing: '-0.045em',
              lineHeight: 1.04,
              color: COLORS.ink,
            }}
          >
            Give each piece of text an address
          </h2>
        </div>

        {/* 4 Tactile Token Tiles */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'stretch',
            gap: interpolate(splitProgress, [0, 1], [0, 34]),
          }}
        >
          {TOKENS.map((tok, i) => {
            const tileDelay = spring({
              frame: frame - (48 + i * 7),
              fps,
              config: { damping: 18, stiffness: 130 },
            });
            const idDelay = spring({
              frame: frame - (118 + i * 9),
              fps,
              config: { damping: 18, stiffness: 120 },
            });

            return (
              <div
                key={tok.id}
                style={{
                  flex: 1,
                  background: COLORS.card,
                  border: `2px solid ${
                    splitProgress > 0.25 ? COLORS.lineStrong : 'transparent'
                  }`,
                  borderRadius: interpolate(splitProgress, [0, 1], [0, 22]),
                  padding: '38px 28px 30px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  boxShadow:
                    splitProgress > 0.3
                      ? '0 22px 44px -30px rgba(34, 32, 29, 0.22)'
                      : 'none',
                  translate: `0px ${(1 - tileDelay) * 24}px`,
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 48,
                    fontWeight: 600,
                    letterSpacing: '-0.03em',
                    color: COLORS.ink,
                  }}
                >
                  {tok.text}
                </span>

                {/* Vocabulary ID pill */}
                <div
                  style={{
                    marginTop: 32,
                    width: '100%',
                    padding: '18px 20px',
                    borderRadius: 14,
                    background: COLORS.parchment,
                    border: `1.5px solid ${COLORS.line}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: idDelay,
                    scale: String(0.9 + 0.1 * idDelay),
                  }}
                >
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 620,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: COLORS.muted,
                    }}
                  >
                    Token ID
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 34,
                      fontWeight: 700,
                      color: COLORS.amberDeep,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {tok.id}
                  </span>
                </div>

                <p
                  style={{
                    margin: '18px 0 0',
                    fontSize: 20,
                    color: COLORS.softMuted,
                    opacity: idDelay,
                  }}
                >
                  {tok.note}
                </p>
              </div>
            );
          })}
        </div>

        {/* Array readout + crisp takeaway */}
        <div
          style={{
            marginTop: 56,
            padding: '28px 38px',
            borderRadius: 18,
            background: COLORS.parchment,
            border: `1px solid ${COLORS.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 40,
            opacity: noteIn,
            translate: `0px ${(1 - noteIn) * 18}px`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 34,
              fontWeight: 650,
              color: COLORS.amberDeep,
            }}
          >
            [ 12, 37, 91, 8 ]
          </span>
          <span
            style={{
              fontSize: 27,
              color: COLORS.muted,
              lineHeight: 1.35,
            }}
          >
            ID <strong style={{ color: COLORS.ink }}>91</strong> is simply a row address in the vocabulary table—not a quantity.
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
