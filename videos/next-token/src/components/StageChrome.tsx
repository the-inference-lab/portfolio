import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONTS, SCENES, TOTAL_FRAMES } from '../theme';

export const BrandMark: React.FC<{ size?: number; inverted?: boolean }> = ({
  size = 28,
  inverted = false,
}) => {
  const dark = inverted ? '#fcf8f2' : COLORS.ink;
  const accent = inverted ? '#e59e4c' : COLORS.amber;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <rect x="8" y="8" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="8" y="25.25" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="25.25" y="25.25" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="8" y="42.5" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="25.25" y="42.5" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="42.5" y="42.5" width="13.5" height="13.5" rx="2.75" fill={dark} />
      <rect x="42.5" y="8" width="13.5" height="13.5" rx="2.75" fill={accent} />
    </svg>
  );
};

export const StageChrome: React.FC = () => {
  const frame = useCurrentFrame();

  const currentScene =
    SCENES.find((s) => frame >= s.start && frame < s.start + s.duration) ??
    SCENES[SCENES.length - 1];

  // Hide top chrome gently during final end-card (last 210 frames)
  const chromeOpacity = interpolate(frame, [TOTAL_FRAMES - 220, TOTAL_FRAMES - 185], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const progressPct = Math.min(100, (frame / TOTAL_FRAMES) * 100);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Subtle warm paper radial vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(252,248,242,0) 48%, rgba(235,221,201,0.42) 100%)',
        }}
      />

      {/* Top header bar */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 80,
          right: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: chromeOpacity,
          fontFamily: FONTS.sans,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <BrandMark size={28} />
          <span
            style={{
              fontSize: 18,
              fontWeight: 620,
              letterSpacing: '-0.02em',
              color: COLORS.ink,
            }}
          >
            The Inference Labs
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 20px',
            borderRadius: 999,
            background: COLORS.card,
            border: `1px solid ${COLORS.line}`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 650,
              color: COLORS.amberDeep,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {currentScene.num} / 07
          </span>
          <span style={{ width: 1, height: 14, background: COLORS.lineStrong }} />
          <span
            style={{
              fontSize: 16,
              fontWeight: 560,
              color: COLORS.muted,
              letterSpacing: '-0.01em',
            }}
          >
            {currentScene.title}
          </span>
        </div>
      </div>

      {/* Bottom ultra-thin warm amber progress hairline */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          bottom: 36,
          height: 3,
          borderRadius: 99,
          background: COLORS.line,
          opacity: chromeOpacity * 0.85,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: `linear-gradient(90deg, ${COLORS.amberDeep}, ${COLORS.amberBright})`,
            borderRadius: 99,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
