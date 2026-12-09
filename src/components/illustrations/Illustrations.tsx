import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme';

interface IllustrationProps {
  width?: number;
}

const HEART = (x: number, y: number, s: number) =>
  `M${x} ${y + 9 * s}c-1.6-1.2-9-5.6-9-10.4 0-2.6 2-4.6 4.5-4.6 1.9 0 3.5 1.1 4.5 2.7 1-1.6 2.6-2.7 4.5-2.7 2.5 0 4.5 2 4.5 4.6 0 4.8-7.4 9.2-9 10.4z`;

const SPARKLE = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${
    y + r * 0.18
  } ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${
    y - r * 0.18
  } ${x} ${y - r}Z`;

/** Onboarding 1: a cared-for home. */
export function HomeCareIllustration({ width = 280 }: IllustrationProps) {
  return (
    <Svg width={width} height={(width * 240) / 280} viewBox="0 0 280 240">
      <Circle cx={140} cy={118} r={104} fill={colors.primary50} />
      <Ellipse cx={140} cy={208} rx={112} ry={9} fill={colors.primary100} />
      {/* house */}
      <Rect x={82} y={102} width={116} height={106} rx={8} fill={colors.white} />
      <Rect x={170} y={58} width={16} height={34} rx={3} fill={colors.primaryStrong} />
      <Path
        d="M66 110 L140 50 L214 110"
        fill={colors.primary}
        stroke={colors.primary}
        strokeWidth={10}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Path d={HEART(140, 78, 1.1)} fill={colors.white} />
      {/* windows */}
      <Rect x={96} y={124} width={28} height={26} rx={5} fill={colors.primary100} />
      <Line x1={110} y1={124} x2={110} y2={150} stroke={colors.white} strokeWidth={3} />
      <Rect x={156} y={124} width={28} height={26} rx={5} fill={colors.primary100} />
      <Line x1={170} y1={124} x2={170} y2={150} stroke={colors.white} strokeWidth={3} />
      {/* door */}
      <Rect x={126} y={156} width={28} height={52} rx={5} fill={colors.accent} />
      <Circle cx={147} cy={184} r={2.5} fill={colors.white} />
      {/* bushes */}
      <Circle cx={66} cy={196} r={17} fill={colors.primary} />
      <Circle cx={86} cy={200} r={12} fill={colors.primary200} />
      <Circle cx={212} cy={198} r={13} fill={colors.primary200} />
      <Circle cx={229} cy={195} r={16} fill={colors.primary} />
      {/* sparkles */}
      <Path d={SPARKLE(226, 66, 13)} fill={colors.accent} />
      <Path d={SPARKLE(56, 84, 9)} fill={colors.primary200} />
      <Path d={SPARKLE(240, 132, 7)} fill={colors.primary} />
      <Path d={SPARKLE(44, 140, 6)} fill={colors.accent} />
    </Svg>
  );
}

/** Onboarding 2: looking after home and parents from afar. */
export function AwayIllustration({ width = 280 }: IllustrationProps) {
  return (
    <Svg width={width} height={(width * 240) / 280} viewBox="0 0 280 240">
      <Circle cx={140} cy={118} r={104} fill={colors.primary50} />
      <Ellipse cx={110} cy={206} rx={86} ry={8} fill={colors.primary100} />
      {/* dotted travel path */}
      <Path
        d="M96 92 C 110 30, 190 26, 206 70"
        fill="none"
        stroke={colors.primaryStrong}
        strokeWidth={3}
        strokeDasharray="2 9"
        strokeLinecap="round"
      />
      {/* house */}
      <Rect x={48} y={124} width={96} height={82} rx={8} fill={colors.white} />
      <Path
        d="M36 130 L96 84 L156 130"
        fill={colors.primary}
        stroke={colors.primary}
        strokeWidth={9}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Rect x={84} y={160} width={24} height={46} rx={4} fill={colors.accent} />
      <Rect x={60} y={142} width={18} height={18} rx={4} fill={colors.primary100} />
      <Rect x={114} y={142} width={18} height={18} rx={4} fill={colors.primary100} />
      {/* phone */}
      <G>
        <Rect x={178} y={74} width={64} height={116} rx={14} fill={colors.text} />
        <Rect x={184} y={84} width={52} height={96} rx={9} fill={colors.white} />
        <Circle cx={210} cy={112} r={16} fill={colors.primary50} />
        <Path d={HEART(210, 104, 1)} fill={colors.primary} />
        <Rect x={192} y={136} width={36} height={6} rx={3} fill={colors.primary100} />
        <Rect x={196} y={148} width={28} height={6} rx={3} fill={colors.primary100} />
        <Rect x={194} y={162} width={32} height={10} rx={5} fill={colors.accent} />
      </G>
      {/* shield */}
      <Path
        d="M140 50 l22 8 v14 c0 14-9 22-22 27-13-5-22-13-22-27 v-14z"
        fill={colors.primaryStrong}
      />
      <Path
        d="M131 74 l6 6 l12-13"
        fill="none"
        stroke={colors.white}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d={SPARKLE(252, 52, 9)} fill={colors.accent} />
      <Path d={SPARKLE(36, 96, 7)} fill={colors.primary200} />
    </Svg>
  );
}

/** Onboarding 3: simple plans and scheduling. */
export function BookingIllustration({ width = 280 }: IllustrationProps) {
  const dots = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const cx = 96 + col * 22;
      const cy = 124 + row * 22;
      const isPicked = row === 1 && col === 3;
      dots.push(
        <Circle
          key={`${row}-${col}`}
          cx={cx}
          cy={cy}
          r={isPicked ? 10 : 6}
          fill={isPicked ? colors.accent : colors.primary100}
        />,
      );
    }
  }
  return (
    <Svg width={width} height={(width * 240) / 280} viewBox="0 0 280 240">
      <Circle cx={140} cy={118} r={104} fill={colors.primary50} />
      <Ellipse cx={140} cy={210} rx={96} ry={8} fill={colors.primary100} />
      {/* calendar */}
      <Rect x={70} y={66} width={140} height={136} rx={18} fill={colors.white} />
      <Path d="M70 84 a18 18 0 0 1 18-18 h104 a18 18 0 0 1 18 18 v16 H70z" fill={colors.primary} />
      <Rect x={98} y={54} width={10} height={24} rx={5} fill={colors.primaryStrong} />
      <Rect x={172} y={54} width={10} height={24} rx={5} fill={colors.primaryStrong} />
      {dots}
      <Path
        d="M156 146 l3 3 l6-6"
        fill="none"
        stroke={colors.text}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* clock */}
      <Circle cx={222} cy={180} r={30} fill={colors.accent} />
      <Circle cx={222} cy={180} r={22} fill={colors.white} />
      <Path
        d="M222 167 v14 l9 6"
        fill="none"
        stroke={colors.text}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* check badge */}
      <Circle cx={66} cy={176} r={20} fill={colors.primaryStrong} />
      <Path
        d="M57 176 l6 6 l11-12"
        fill="none"
        stroke={colors.white}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d={SPARKLE(238, 70, 11)} fill={colors.accent} />
      <Path d={SPARKLE(44, 104, 8)} fill={colors.primary200} />
    </Svg>
  );
}
