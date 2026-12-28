import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const WORDS = ['The', '·bank', '·approved', '·the'];
// Exact softmax attention weights from next-token.js
const ROWS: (number | null)[][] = [
  [1.0, null, null, null],
  [0.269, 0.731, null, null],
  [0.09, 0.665, 0.245, null],
  [0.038, 0.102, 0.757, 0.102],
];

const LAST_WEIGHTS = [
  { word: 'The', pct: 3.8, x: 110, stroke: 2.5, delay: 204 },
  { word: '·bank', pct: 10.2, x: 310, stroke: 5, delay: 222 },
  { word: '·approved', pct: 75.7, x: 510, stroke: 13, delay: 243 },
  { word: '·the', pct: 10.2, x: 710, stroke: 5, delay: 264 },
];

export const Scene4Attention: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const maskIn = spring({ frame: frame - 90, fps, config: { damping: 18, stiffness: 120 } });
  const row4Focus = spring({ frame: frame - 165, fps, config: { damping: 20 } });
  const formulaIn = spring({ frame: frame - 340, fps, config: { damping: 200 } });

  const exitOpacity = interpolate(frame, [514, 540], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Animated traveling pulse along the dominant "approved -> the" arc
  const pulseT = ((frame - 250) % 60) / 60;
  const showPulse = frame > 275;

  return (
    <AbsoluteFill
      style={{
        background: COLORS.paper,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '122px 100px 96px',
        fontFamily: FONTS.sans,
        opacity: exitOpacity,
      }}
    >
      <div style={{ width: '100%', maxWidth: 1620 }}>
        {/* Header */}
        <div
          style={{
            marginBottom: 46,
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
            Step 3 · Causal Self-Attention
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
            Route context from earlier tokens
          </h2>
        </div>

        {/* 2-Column Centerpiece: Left 4x4 Causal Matrix | Right Luminous Attention Arcs */}
        <div style={{ display: 'grid', gridTemplateColumns: '650px 1fr', gap: 56, alignItems: 'center' }}>
          {/* Left: 4x4 Causal Attention Heatmap */}
          <div
            style={{
              background: COLORS.card,
              border: `1.5px solid ${COLORS.lineStrong}`,
              borderRadius: 22,
              padding: '28px 28px 24px',
              boxShadow: '0 20px 44px -32px rgba(34, 32, 29, 0.24)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 640, color: COLORS.ink }}>
                Causal Attention Matrix
              </span>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: COLORS.espresso,
                  color: COLORS.paper,
                  opacity: maskIn,
                }}
              >
                Future Masked (−∞)
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '124px repeat(4, 1fr)',
                gap: 8,
                alignItems: 'center',
                fontFamily: FONTS.mono,
              }}
            >
              <div style={{ fontSize: 15, color: COLORS.softMuted }}>Query ↓</div>
              {WORDS.map((w) => (
                <div
                  key={w}
                  style={{ textAlign: 'center', fontSize: 17, fontWeight: 650, color: COLORS.muted, paddingBottom: 6 }}
                >
                  {w}
                </div>
              ))}

              {ROWS.map((row, rIdx) => {
                const isLast = rIdx === 3;
                return (
                  <React.Fragment key={WORDS[rIdx]}>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: isLast ? 700 : 550,
                        color: isLast ? COLORS.amberDeep : COLORS.ink,
                      }}
                    >
                      {WORDS[rIdx]}
                    </div>
                    {row.map((val, cIdx) => {
                      const isMasked = val === null;
                      const highlight = isLast && row4Focus > 0.2;
                      return (
                        <div
                          key={cIdx}
                          style={{
                            height: 68,
                            borderRadius: 12,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 19,
                            fontWeight: val && val > 0.5 ? 700 : 560,
                            fontVariantNumeric: 'tabular-nums',
                            background: isMasked
                              ? `rgba(61, 44, 30, ${(0.08 + 0.08 * maskIn).toFixed(2)})`
                              : `rgba(188, 101, 29, ${(0.08 + 0.72 * val).toFixed(2)})`,
                            color: isMasked
                              ? COLORS.softMuted
                              : val > 0.55
                              ? '#fffdf9'
                              : COLORS.ink,
                            border: highlight
                              ? `2.5px solid ${COLORS.amberDeep}`
                              : `1px solid ${COLORS.line}`,
                          }}
                        >
                          {isMasked ? '—' : `${(val * 100).toFixed(1)}%`}
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Right: Luminous Attention Arcs into Position 4 ("·the") */}
          <div
            style={{
              background: COLORS.card,
              border: `1.5px solid ${COLORS.lineStrong}`,
              borderRadius: 22,
              padding: '30px 32px 26px',
              boxShadow: '0 20px 44px -32px rgba(34, 32, 29, 0.24)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
              <span style={{ fontSize: 22, fontWeight: 640, color: COLORS.ink }}>
                Position 4 (“·the”) gathers context
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.amberDeep }}>
                Q · Kᵀ / √dₖ
              </span>
            </div>

            <svg width="820" height="330" viewBox="0 0 820 330" style={{ width: '100%', height: 'auto', display: 'block' }}>
              <defs>
                <linearGradient id="beamHot" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e39a47" />
                  <stop offset="100%" stopColor="#8e4713" />
                </linearGradient>
              </defs>

              {/* Bezier attention arcs from each earlier token to position 4 (x=710, y=225) */}
              {LAST_WEIGHTS.map((item, idx) => {
                const arcProgress = spring({
                  frame: frame - item.delay,
                  fps,
                  config: { damping: 18, stiffness: 85 },
                });
                const isSelf = idx === 3;
                const startX = item.x;
                const endX = 710;
                const baseY = 225;
                const peakY = isSelf ? 145 : 42 + idx * 36;
                const midX = isSelf ? 710 : (startX + endX) / 2;
                const d = isSelf
                  ? `M 692 ${baseY} C 682 145, 738 145, 728 ${baseY}`
                  : `M ${startX} ${baseY} Q ${midX} ${peakY} ${endX} ${baseY}`;

                const isDominant = idx === 2;
                const dashLen = 800;
                const dashOffset = dashLen * (1 - arcProgress);

                // Compute point along quadratic curve for animated value packet on dominant arc
                const t = pulseT;
                const bx = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * endX;
                const by = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * peakY + t * t * baseY;

                return (
                  <g key={item.word}>
                    <path
                      d={d}
                      fill="none"
                      stroke={isDominant ? 'url(#beamHot)' : COLORS.amber}
                      strokeOpacity={isDominant ? 0.95 : 0.45}
                      strokeWidth={item.stroke}
                      strokeLinecap="round"
                      strokeDasharray={dashLen}
                      strokeDashoffset={dashOffset}
                    />
                    {isDominant && showPulse && (
                      <circle cx={bx} cy={by} r="9" fill="#fffdf9" stroke={COLORS.amberDeep} strokeWidth="4" />
                    )}
                    {/* Weight badge above arc */}
                    <g opacity={arcProgress}>
                      <rect
                        x={midX - 42}
                        y={(isSelf ? 120 : peakY * 0.5 + baseY * 0.5 - 42) - 18}
                        width="84"
                        height="34"
                        rx="17"
                        fill={isDominant ? COLORS.amberDeep : COLORS.parchment}
                        stroke={isDominant ? COLORS.amberDeep : COLORS.lineStrong}
                      />
                      <text
                        x={midX}
                        y={(isSelf ? 120 : peakY * 0.5 + baseY * 0.5 - 42) + 5}
                        textAnchor="middle"
                        fontFamily={FONTS.mono}
                        fontSize="16"
                        fontWeight="700"
                        fill={isDominant ? '#fffdf9' : COLORS.ink}
                      >
                        {item.pct.toFixed(1)}%
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 4 Token Nodes along bottom */}
              {LAST_WEIGHTS.map((item, idx) => {
                const isDominant = idx === 2;
                const isTarget = idx === 3;
                return (
                  <g key={item.word}>
                    <rect
                      x={item.x - 74}
                      y={226}
                      width="148"
                      height="64"
                      rx="14"
                      fill={isTarget ? COLORS.espresso : isDominant ? COLORS.amberSoft : COLORS.paper}
                      stroke={isTarget ? COLORS.espresso : isDominant ? COLORS.amber : COLORS.lineStrong}
                      strokeWidth="2"
                    />
                    <text
                      x={item.x}
                      y={266}
                      textAnchor="middle"
                      fontFamily={FONTS.mono}
                      fontSize="22"
                      fontWeight="650"
                      fill={isTarget ? '#fcf8f2' : COLORS.ink}
                    >
                      {item.word}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bottom concise summary strip */}
        <div
          style={{
            marginTop: 40,
            padding: '22px 34px',
            borderRadius: 16,
            background: COLORS.parchment,
            border: `1px solid ${COLORS.line}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 32,
            opacity: formulaIn,
            translate: `0px ${(1 - formulaIn) * 14}px`,
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 25, fontWeight: 650, color: COLORS.amberDeep }}>
            output = softmax(QKᵀ / √dₖ + mask) × V
          </span>
          <span style={{ fontSize: 24, color: COLORS.muted }}>
            <strong style={{ color: COLORS.ink }}>“approved”</strong> supplies three-quarters of this head’s signal into “the.”
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
