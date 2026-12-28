import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const CANDIDATES = [
  { word: '·loan', logit: 2.0 },
  { word: '·transfer', logit: 1.0 },
  { word: '·payment', logit: 0.0 },
];

function computeSoftmax(temp: number): number[] {
  const scaled = CANDIDATES.map((c) => Math.exp(c.logit / temp));
  const total = scaled.reduce((a, b) => a + b, 0);
  return scaled.map((v) => (v / total) * 100);
}

export const Scene6Softmax: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const barsIn = spring({ frame: frame - 78, fps, config: { damping: 18, stiffness: 100 } });
  const dialIn = spring({ frame: frame - 175, fps, config: { damping: 18 } });

  // Live Temperature sweep:
  // 0..200: T = 1.0
  // 200..265: sweep smoothly 1.0 -> 0.5 (peaked!)
  // 265..310: hold 0.5
  // 310..375: sweep smoothly 0.5 -> 2.0 (flattened!)
  // 375..410: hold 2.0
  // 410..440: settle back to 1.0
  let temp = 1.0;
  if (frame >= 200 && frame < 265) {
    temp = interpolate(frame, [200, 265], [1.0, 0.5], { easing: Easing.inOut(Easing.cubic) });
  } else if (frame >= 265 && frame < 310) {
    temp = 0.5;
  } else if (frame >= 310 && frame < 375) {
    temp = interpolate(frame, [310, 375], [0.5, 2.0], { easing: Easing.inOut(Easing.cubic) });
  } else if (frame >= 375 && frame < 410) {
    temp = 2.0;
  } else if (frame >= 410) {
    temp = interpolate(frame, [410, 440], [2.0, 1.0], {
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  const probs = computeSoftmax(temp);
  const modeLabel =
    temp < 0.72
      ? 'Low temperature · sharp & deterministic'
      : temp > 1.45
      ? 'High temperature · flat & exploratory'
      : 'Temperature 1.0 · calibrated distribution';

  const exitOpacity = interpolate(frame, [426, 450], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Dial needle angle mapped from T in [0.5, 2.0] -> [-65deg, +65deg]
  const needleAngle = interpolate(temp, [0.5, 2.0], [-65, 65], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.paper,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '122px 110px 98px',
        fontFamily: FONTS.sans,
        opacity: exitOpacity,
      }}
    >
      <div style={{ width: '100%', maxWidth: 1600 }}>
        {/* Header */}
        <div
          style={{
            marginBottom: 48,
            opacity: headerIn,
            translate: `0px ${(1 - headerIn) * 16}px`,
          }}
        >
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
            Step 5 · Unembedding, Softmax &amp; Temperature
          </p>
          <h2
            style={{
              margin: 0,
              fontSize: 68,
              fontWeight: 560,
              letterSpacing: '-0.045em',
              lineHeight: 1.04,
              color: COLORS.ink,
            }}
          >
            Score every token &amp; shape probabilities
          </h2>
        </div>

        {/* 2-Column Stage: Left Probability Bars | Right Live Temperature Dial */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 440px', gap: 48, alignItems: 'stretch' }}>
          {/* Probability Distribution Card */}
          <div
            style={{
              background: COLORS.card,
              border: `1.5px solid ${COLORS.lineStrong}`,
              borderRadius: 22,
              padding: '38px 42px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 20px 44px -32px rgba(34, 32, 29, 0.22)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 28 }}>
              <span style={{ fontSize: 24, fontWeight: 640, color: COLORS.ink }}>
                Next-token probabilities
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: COLORS.amberDeep }}>
                softmax(logits / T)
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
              {CANDIDATES.map((cand, idx) => {
                const pct = probs[idx];
                const barWidth = pct * barsIn;
                const isTop = idx === 0;
                return (
                  <div key={cand.word}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        marginBottom: 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 34,
                            fontWeight: isTop ? 700 : 600,
                            color: isTop ? COLORS.ink : COLORS.muted,
                          }}
                        >
                          {cand.word}
                        </span>
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 20,
                            color: COLORS.softMuted,
                          }}
                        >
                          logit {cand.logit.toFixed(1)}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 34,
                          fontWeight: 700,
                          color: isTop ? COLORS.amberDeep : COLORS.muted,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {pct.toFixed(1)}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: 30,
                        borderRadius: 10,
                        background: COLORS.parchment,
                        border: `1px solid ${COLORS.line}`,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${barWidth}%`,
                          borderRadius: 9,
                          background: isTop
                            ? `linear-gradient(90deg, ${COLORS.amberDeep}, ${COLORS.amberBright})`
                            : '#bfa384',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Temperature Dial Card */}
          <div
            style={{
              background: COLORS.espresso,
              color: COLORS.paper,
              borderRadius: 22,
              padding: '36px 34px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: dialIn,
              scale: String(0.94 + 0.06 * dialIn),
            }}
          >
            <span
              style={{
                fontSize: 17,
                fontWeight: 650,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: COLORS.amberBright,
              }}
            >
              Temperature Dial
            </span>

            <svg width="260" height="175" viewBox="0 0 260 175">
              {/* Gauge arc */}
              <path
                d="M 35 145 A 95 95 0 0 1 225 145"
                fill="none"
                stroke="rgba(252,248,242,0.18)"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 35 145 A 95 95 0 0 1 225 145"
                fill="none"
                stroke={COLORS.amberBright}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray="298"
                strokeDashoffset={298 * (1 - (temp - 0.5) / 1.5)}
              />
              {/* Needle */}
              <g transform={`rotate(${needleAngle} 130 145)`}>
                <line x1="130" y1="145" x2="130" y2="62" stroke="#fcf8f2" strokeWidth="5" strokeLinecap="round" />
              </g>
              <circle cx="130" cy="145" r="11" fill={COLORS.amberBright} />
              <text x="28" y="170" fontFamily={FONTS.mono} fontSize="15" fill="#d9c6b0">0.5</text>
              <text x="122" y="34" fontFamily={FONTS.mono} fontSize="15" fill="#d9c6b0">1.0</text>
              <text x="208" y="170" fontFamily={FONTS.mono} fontSize="15" fill="#d9c6b0">2.0</text>
            </svg>

            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 56,
                  fontWeight: 700,
                  color: '#fcf8f2',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                T = {temp.toFixed(2)}
              </div>
              <p
                style={{
                  margin: '12px 0 0',
                  fontSize: 21,
                  lineHeight: 1.4,
                  color: '#e6d5c1',
                }}
              >
                {modeLabel}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
