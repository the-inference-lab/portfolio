import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const LAYERS = [
  { label: 'Layer 1', focus: 'Syntax & local ties', intensity: 0.25 },
  { label: 'Layer 2', focus: 'Entity & verb roles', intensity: 0.44 },
  { label: 'Layer 3', focus: 'Banking context', intensity: 0.65 },
  { label: 'Layer N', focus: 'Next-token readiness', intensity: 0.94 },
];

export const Scene5FFN: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const expandIn = spring({ frame: frame - 50, fps, config: { damping: 16, stiffness: 105 } });
  const mergeIn = spring({ frame: frame - 108, fps, config: { damping: 18, stiffness: 120 } });
  const stackIn = spring({ frame: frame - 168, fps, config: { damping: 18, stiffness: 95 } });

  const exitOpacity = interpolate(frame, [304, 330], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Animated progress wave across the 4 stacked layers
  const activeLayerIdx = Math.min(
    3,
    Math.floor(
      interpolate(frame, [188, 282], [0, 4], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    )
  );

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
            Step 4 · Residual Stream &amp; FFN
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
            Transform features &amp; repeat across layers
          </h2>
        </div>

        {/* Top Architecture Block: Residual Highway + FFN Expand -> GELU -> Project -> + */}
        <div
          style={{
            background: COLORS.card,
            border: `1.5px solid ${COLORS.lineStrong}`,
            borderRadius: 22,
            padding: '34px 40px',
            boxShadow: '0 20px 44px -32px rgba(34, 32, 29, 0.22)',
          }}
        >
          <svg width="1500" height="270" viewBox="0 0 1500 270" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Top Residual Highway */}
            <path d="M 150 62 H 1245" stroke={COLORS.espresso} strokeWidth="5" strokeDasharray="10 8" />
            <text x="695" y="42" textAnchor="middle" fontFamily={FONTS.mono} fontSize="20" fontWeight="600" fill={COLORS.muted}>
              Residual highway (preserves incoming state u)
            </text>

            {/* Input state u */}
            <rect x="20" y="26" width="150" height="72" rx="14" fill={COLORS.espresso} />
            <text x="95" y="69" textAnchor="middle" fontFamily={FONTS.mono} fontSize="24" fontWeight="650" fill="#fcf8f2">
              State u
            </text>

            {/* Branch down into FFN */}
            <path d="M 170 62 C 230 62, 240 192, 310 192" fill="none" stroke={COLORS.amber} strokeWidth="4.5" />

            {/* FFN Expand 512 -> 2048 */}
            <g opacity={expandIn}>
              <rect x="310" y="148" width="230" height="88" rx="14" fill={COLORS.parchment} stroke={COLORS.amber} strokeWidth="2.5" />
              <text x="425" y="186" textAnchor="middle" fontFamily={FONTS.sans} fontSize="24" fontWeight="650" fill={COLORS.ink}>
                Expand
              </text>
              <text x="425" y="216" textAnchor="middle" fontFamily={FONTS.mono} fontSize="19" fill={COLORS.amberDeep}>
                512 → 2,048
              </text>
            </g>

            {/* Arrow to GELU */}
            <path d="M 540 192 H 625" stroke={COLORS.amber} strokeWidth="4" opacity={expandIn} />

            {/* GELU Nonlinearity */}
            <g opacity={expandIn}>
              <rect x="625" y="148" width="245" height="88" rx="14" fill={COLORS.amberSoft} stroke={COLORS.amberDeep} strokeWidth="2.5" />
              <text x="747" y="186" textAnchor="middle" fontFamily={FONTS.sans} fontSize="24" fontWeight="650" fill={COLORS.ink}>
                GELU Activation
              </text>
              <text x="747" y="216" textAnchor="middle" fontFamily={FONTS.mono} fontSize="19" fill={COLORS.amberDeep}>
                Amplify &amp; gate features
              </text>
            </g>

            {/* Arrow to Down-project */}
            <path d="M 870 192 H 955" stroke={COLORS.amber} strokeWidth="4" opacity={expandIn} />

            {/* Down-project 2048 -> 512 */}
            <g opacity={expandIn}>
              <rect x="955" y="148" width="230" height="88" rx="14" fill={COLORS.parchment} stroke={COLORS.amber} strokeWidth="2.5" />
              <text x="1070" y="186" textAnchor="middle" fontFamily={FONTS.sans} fontSize="24" fontWeight="650" fill={COLORS.ink}>
                Project Down
              </text>
              <text x="1070" y="216" textAnchor="middle" fontFamily={FONTS.mono} fontSize="19" fill={COLORS.amberDeep}>
                2,048 → 512
              </text>
            </g>

            {/* Merge back up into Residual '+' */}
            <path d="M 1185 192 C 1235 192, 1265 110, 1280 92" fill="none" stroke={COLORS.amberDeep} strokeWidth="4.5" opacity={mergeIn} />

            <g opacity={mergeIn}>
              <circle cx="1280" cy="62" r="30" fill={COLORS.amberDeep} />
              <text x="1280" y="73" textAnchor="middle" fontFamily={FONTS.sans} fontSize="38" fontWeight="700" fill="#fcf8f2">
                +
              </text>
              <path d="M 1310 62 H 1352" stroke={COLORS.espresso} strokeWidth="4.5" />
              <rect x="1352" y="26" width="132" height="72" rx="14" fill={COLORS.amber} />
              <text x="1418" y="69" textAnchor="middle" fontFamily={FONTS.mono} fontSize="22" fontWeight="700" fill="#fffdf9">
                u + Δ
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom Stack: Repeating across N Transformer Layers */}
        <div
          style={{
            marginTop: 38,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 24,
            opacity: stackIn,
            translate: `0px ${(1 - stackIn) * 24}px`,
          }}
        >
          {LAYERS.map((layer, idx) => {
            const isActive = idx <= activeLayerIdx;
            const isCurrent = idx === activeLayerIdx;
            return (
              <div
                key={layer.label}
                style={{
                  background: isCurrent ? COLORS.espresso : COLORS.card,
                  color: isCurrent ? COLORS.paper : COLORS.ink,
                  border: `2px solid ${isActive ? COLORS.amber : COLORS.line}`,
                  borderRadius: 18,
                  padding: '24px 26px',
                  scale: isCurrent ? '1.03' : '1',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 700 }}>
                    {layer.label}
                  </span>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      background: isActive ? COLORS.amberBright : COLORS.lineStrong,
                    }}
                  />
                </div>
                <p
                  style={{
                    margin: '12px 0 0',
                    fontSize: 22,
                    color: isCurrent ? '#e9d7c2' : COLORS.muted,
                  }}
                >
                  {layer.focus}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
