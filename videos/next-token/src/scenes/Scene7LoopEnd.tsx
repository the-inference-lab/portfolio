import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandMark } from '../components/StageChrome';
import { COLORS, FONTS } from '../theme';

export const Scene7LoopEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Part A: Decode, KV Cache & Autoregressive Loop (frames 0..265)
  const lockIn = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 120 } });
  const kvIn = spring({ frame: frame - 95, fps, config: { damping: 18, stiffness: 110 } });
  const loopIn = spring({ frame: frame - 148, fps, config: { damping: 18, stiffness: 90 } });

  const partAOpacity = interpolate(frame, [240, 275], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Part B: End Card (frames 270..480)
  const endCardIn = spring({ frame: frame - 282, fps, config: { damping: 20, stiffness: 90 } });
  const endSubIn = spring({ frame: frame - 315, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill style={{ background: COLORS.paper, fontFamily: FONTS.sans }}>
      {/* PART A: Decode + KV Cache + Autoregressive Loop */}
      {frame < 285 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '122px 110px 98px',
            opacity: partAOpacity,
          }}
        >
          <div style={{ width: '100%', maxWidth: 1580 }}>
            <p
              style={{
                margin: '0 0 10px',
                fontSize: 20,
                fontWeight: 650,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: COLORS.amberDeep,
              }}
            >
              Step 6 · Sample, Cache &amp; Repeat
            </p>
            <h2
              style={{
                margin: '0 0 48px',
                fontSize: 68,
                fontWeight: 560,
                letterSpacing: '-0.045em',
                lineHeight: 1.04,
                color: COLORS.ink,
              }}
            >
              Append the token &amp; predict again
            </h2>

            {/* Sentence with "loan" locking in */}
            <div
              style={{
                background: COLORS.card,
                border: `1.5px solid ${COLORS.lineStrong}`,
                borderRadius: 22,
                padding: '44px 48px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 16,
                boxShadow: '0 22px 46px -34px rgba(34, 32, 29, 0.25)',
              }}
            >
              <span
                style={{
                  fontSize: 64,
                  fontWeight: 560,
                  letterSpacing: '-0.04em',
                  color: COLORS.ink,
                }}
              >
                The bank approved the
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '10px 28px',
                  borderRadius: 16,
                  background: COLORS.amberDeep,
                  color: '#fcf8f2',
                  fontSize: 64,
                  fontWeight: 620,
                  letterSpacing: '-0.04em',
                  scale: String(0.75 + 0.25 * lockIn),
                  opacity: lockIn,
                }}
              >
                loan
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 68,
                  height: 82,
                  borderRadius: 14,
                  border: `2.5px dashed ${COLORS.amber}`,
                  background: COLORS.parchment,
                  fontFamily: FONTS.mono,
                  fontSize: 44,
                  color: COLORS.amberDeep,
                  opacity: loopIn,
                }}
              >
                ?
              </span>
            </div>

            {/* Bottom 2 Cards: KV Cache Shelf + Autoregressive Loop */}
            <div
              style={{
                marginTop: 42,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 32,
              }}
            >
              {/* KV Cache Card */}
              <div
                style={{
                  background: COLORS.parchment,
                  border: `1.5px solid ${COLORS.lineStrong}`,
                  borderRadius: 20,
                  padding: '30px 34px',
                  opacity: kvIn,
                  translate: `0px ${(1 - kvIn) * 20}px`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <span style={{ fontSize: 24, fontWeight: 650, color: COLORS.ink }}>KV Cache</span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.amberDeep }}>
                    Reused · No Recompute
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  {['The', '·bank', '·approved', '·the'].map((w) => (
                    <div
                      key={w}
                      style={{
                        flex: 1,
                        padding: '14px 10px',
                        borderRadius: 12,
                        background: COLORS.card,
                        border: `1px solid ${COLORS.lineStrong}`,
                        textAlign: 'center',
                        fontFamily: FONTS.mono,
                        fontSize: 18,
                        color: COLORS.muted,
                      }}
                    >
                      <div style={{ fontWeight: 700, color: COLORS.ink }}>K, V</div>
                      <div style={{ fontSize: 14, marginTop: 4 }}>{w}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Autoregressive Loop Card */}
              <div
                style={{
                  background: COLORS.espresso,
                  color: COLORS.paper,
                  borderRadius: 20,
                  padding: '30px 34px',
                  opacity: loopIn,
                  translate: `0px ${(1 - loopIn) * 20}px`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span style={{ fontSize: 24, fontWeight: 650 }}>Autoregressive Loop</span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.amberBright }}>
                    1 token / step
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 23, lineHeight: 1.45, color: '#e6d5c1' }}>
                  Feed <strong style={{ color: COLORS.amberBright }}>“·loan”</strong> back into the stack, attend to cached keys &amp; values, and repeat until a stop token.
                </p>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* PART B: Editorial End Card */}
      {frame >= 265 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            background: COLORS.paper,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              opacity: endCardIn,
              scale: String(0.94 + 0.06 * endCardIn),
            }}
          >
            <BrandMark size={92} />
            <h1
              style={{
                margin: '32px 0 0',
                fontSize: 82,
                fontWeight: 560,
                letterSpacing: '-0.055em',
                lineHeight: 1,
                color: COLORS.ink,
              }}
            >
              The Inference Labs
            </h1>
            <p
              style={{
                margin: '22px 0 0',
                fontSize: 34,
                letterSpacing: '-0.02em',
                color: COLORS.muted,
                opacity: endSubIn,
              }}
            >
              Rethink what’s possible
            </p>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
