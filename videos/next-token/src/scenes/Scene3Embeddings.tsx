import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const EMBED_TOKENS = [
  { text: 'The', id: 12, angle: 18, cells: [0.65, 0.28, 0.82, 0.42, 0.18, 0.74] },
  { text: '·bank', id: 37, angle: 62, cells: [0.32, 0.88, 0.54, 0.76, 0.45, 0.22] },
  { text: '·approved', id: 91, angle: 112, cells: [0.92, 0.44, 0.68, 0.25, 0.86, 0.58] },
  { text: '·the', id: 8, angle: 162, cells: [0.48, 0.62, 0.30, 0.84, 0.52, 0.40] },
];

export const Scene3Embeddings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const ropeIn = spring({ frame: frame - 155, fps, config: { damping: 18, stiffness: 100 } });
  const shapeIn = spring({ frame: frame - 225, fps, config: { damping: 200 } });

  const exitOpacity = interpolate(frame, [304, 330], [1, 0], {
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
        padding: '126px 120px 104px',
        fontFamily: FONTS.sans,
        opacity: exitOpacity,
      }}
    >
      <div style={{ width: '100%', maxWidth: 1560 }}>
        {/* Heading */}
        <div
          style={{
            marginBottom: 56,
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
            Step 2 · Embeddings &amp; Position
          </p>
          <h2
            style={{
              margin: 0,
              fontSize: 70,
              fontWeight: 560,
              letterSpacing: '-0.045em',
              lineHeight: 1.04,
              color: COLORS.ink,
            }}
          >
            Look up meaning vectors &amp; stamp order
          </h2>
        </div>

        {/* Main 2-part Stage: Vocabulary Table (left) -> 4 Vector Columns + RoPE dials (right) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '380px 1fr',
            gap: 56,
            alignItems: 'center',
          }}
        >
          {/* Embedding Table visual */}
          <div
            style={{
              background: COLORS.card,
              border: `1.5px solid ${COLORS.lineStrong}`,
              borderRadius: 22,
              padding: '28px 26px',
              boxShadow: '0 18px 36px -28px rgba(34, 32, 29, 0.2)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 640, color: COLORS.ink }}>
                Embedding Table E
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.amberDeep }}>
                32,000 × 512
              </span>
            </div>

            {[
              { id: '0008', label: '·the', active: true, delay: 78 },
              { id: '0012', label: 'The', active: true, delay: 36 },
              { id: '0013', label: '·a', active: false, delay: 0 },
              { id: '0037', label: '·bank', active: true, delay: 50 },
              { id: '0038', label: '·bond', active: false, delay: 0 },
              { id: '0091', label: '·approved', active: true, delay: 64 },
              { id: '···', label: '31,994 more rows', active: false, delay: 0 },
            ].map((row) => {
              const lit = row.active
                ? spring({ frame: frame - row.delay, fps, config: { damping: 18 } })
                : 0;
              return (
                <div
                  key={row.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 14px',
                    marginBottom: 7,
                    borderRadius: 10,
                    background: lit > 0.2 ? COLORS.amberSoft : COLORS.paper,
                    border: `1px solid ${lit > 0.2 ? COLORS.amber : COLORS.line}`,
                    fontFamily: FONTS.mono,
                    fontSize: 18,
                    color: row.active ? COLORS.ink : COLORS.softMuted,
                    fontWeight: row.active ? 620 : 400,
                  }}
                >
                  <span>{row.id}</span>
                  <span>{row.label}</span>
                </div>
              );
            })}
          </div>

          {/* 4 Lifted Vector Columns + RoPE Rotary Dials */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 26 }}>
            {EMBED_TOKENS.map((tok, idx) => {
              const lift = spring({
                frame: frame - (42 + idx * 13),
                fps,
                config: { damping: 16, stiffness: 105 },
              });
              const dialAngle = interpolate(ropeIn, [0, 1], [0, tok.angle]);

              return (
                <div
                  key={tok.id}
                  style={{
                    background: COLORS.card,
                    border: `1.5px solid ${COLORS.line}`,
                    borderRadius: 20,
                    padding: '24px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    opacity: lift,
                    translate: `0px ${(1 - lift) * 44}px`,
                  }}
                >
                  {/* Token + ID header */}
                  <span style={{ fontFamily: FONTS.mono, fontSize: 28, fontWeight: 650, color: COLORS.ink }}>
                    {tok.text}
                  </span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.amberDeep, marginTop: 4 }}>
                    ID {tok.id}
                  </span>

                  {/* 6-band visual vector representation */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      width: '100%',
                      marginTop: 22,
                    }}
                  >
                    {tok.cells.map((v, cIdx) => (
                      <div
                        key={cIdx}
                        style={{
                          height: 22,
                          borderRadius: 6,
                          background: `rgba(188, 101, 29, ${(0.12 + v * 0.72).toFixed(2)})`,
                          border: `1px solid rgba(142, 71, 19, 0.25)`,
                        }}
                      />
                    ))}
                  </div>

                  {/* RoPE Rotary Position Dial */}
                  <div
                    style={{
                      marginTop: 24,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      opacity: ropeIn,
                      scale: String(0.85 + 0.15 * ropeIn),
                    }}
                  >
                    <svg width="46" height="46" viewBox="0 0 46 46">
                      <circle cx="23" cy="23" r="19" fill={COLORS.parchment} stroke={COLORS.amber} strokeWidth="2.2" />
                      <line
                        x1="23"
                        y1="23"
                        x2="23"
                        y2="7"
                        stroke={COLORS.ink}
                        strokeWidth="3"
                        strokeLinecap="round"
                        transform={`rotate(${dialAngle} 23 23)`}
                      />
                      <circle cx="23" cy="23" r="3.5" fill={COLORS.amberDeep} />
                    </svg>
                    <div style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.muted }}>
                      <div style={{ fontWeight: 650, color: COLORS.ink }}>pos {idx + 1}</div>
                      <div>{Math.round(dialAngle)}° RoPE</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Tensor Shape pill */}
        <div
          style={{
            marginTop: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '22px 34px',
            borderRadius: 16,
            background: COLORS.parchment,
            border: `1px solid ${COLORS.line}`,
            opacity: shapeIn,
            translate: `0px ${(1 - shapeIn) * 14}px`,
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 28, fontWeight: 650, color: COLORS.ink }}>
            Tensor shape: <span style={{ color: COLORS.amberDeep }}>4 × 512</span>
          </span>
          <span style={{ fontSize: 24, color: COLORS.muted }}>
            Rotary position angles let attention distinguish “bank approved” from “approved bank.”
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
