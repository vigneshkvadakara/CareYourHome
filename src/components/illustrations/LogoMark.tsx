import React from 'react';
import Svg, { Path } from 'react-native-svg';
// Shared with scripts/generate-icons.js so the app icon and in-app logo always match.
import logo from '../../assets/brand/logo.json';
import { colors } from '../../theme';

/** Care Your Home mark: a house holding a heart. */
export function LogoMark({
  size = 40,
  color = colors.primary,
  heartColor = colors.white,
}: {
  size?: number;
  color?: string;
  heartColor?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${logo.viewBox} ${logo.viewBox}`}
      accessibilityElementsHidden
    >
      <Path d={logo.house} fill={color} />
      <Path d={logo.heart} fill={heartColor} />
    </Svg>
  );
}
