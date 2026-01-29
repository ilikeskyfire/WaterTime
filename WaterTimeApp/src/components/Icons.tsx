import React from 'react';
import Svg, { Path, Circle, Ellipse, Rect } from 'react-native-svg';

export const WaterIcon = ({ size = 32 }: { size?: number }) => (
  <Svg viewBox="0 0 32 32" width={size} height={size}>
    <Path d="M8 4h16l-2.5 22a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2L8 4z" fill="#E1F5FE" />
    <Path d="M8.5 12h15" stroke="#B3E5FC" strokeWidth="2" strokeLinecap="round"/>
    <Path d="M9 16h14l-1.5 10h-11L9 16z" fill="#81D4FA" opacity="0.5"/>
  </Svg>
);

export const CoffeeIcon = ({ size = 32 }: { size?: number }) => (
  <Svg viewBox="0 0 32 32" width={size} height={size}>
    <Circle cx="16" cy="18" r="9" fill="#8D6E63"/>
    <Ellipse cx="16" cy="18" rx="7" ry="4" fill="#6D4C41"/>
    <Path d="M24 16h2a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3h-1" fill="none" stroke="#8D6E63" strokeWidth="2.5"/>
    <Path d="M12 10c0-2 1-3 1-3" stroke="#D7CCC8" strokeWidth="1.5" strokeLinecap="round"/>
    <Path d="M16 9c0-2 1-3 1-3" stroke="#D7CCC8" strokeWidth="1.5" strokeLinecap="round"/>
    <Path d="M20 10c0-2 1-3 1-3" stroke="#D7CCC8" strokeWidth="1.5" strokeLinecap="round"/>
  </Svg>
);

export const DrinkIcon = ({ size = 32 }: { size?: number }) => (
  <Svg viewBox="0 0 32 32" width={size} height={size}>
    <Path d="M10 10h12l-1.5 18a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2L10 10z" fill="#F8BBD0"/>
    <Rect x="9" y="8" width="14" height="4" rx="1" fill="#EC407A"/>
    <Path d="M18 8V4l-2-2" stroke="#EC407A" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
  </Svg>
);

export const BellIcon = ({ size = 28 }: { size?: number }) => (
  <Svg viewBox="0 0 48 48" width={size} height={size}>
    <Path d="M24 4c-7 0-11 5-11 12v6l-4 6v2h30v-2l-4-6v-6c0-7-4-12-11-12z" fill="#FFB74D"/>
    <Path d="M24 40c2.5 0 4.5-2 4.5-4h-9c0 2 2 4 4.5 4z" fill="#F57C00"/>
    <Path d="M24 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill="#FFB74D"/>
  </Svg>
);

export const HomeIcon = ({ size = 24, color = '#000' }: { size?: number; color?: string }) => (
  <Svg viewBox="0 0 24 24" width={size} height={size}>
    <Path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill={color} />
  </Svg>
);

export const StatsIcon = ({ size = 24, color = '#000' }: { size?: number; color?: string }) => (
  <Svg viewBox="0 0 24 24" width={size} height={size}>
    <Path d="M10 20h4V4h-4v16zm-6 0h4v-8H4v8zM16 9v11h4V9h-4z" fill={color} />
  </Svg>
);

export const SettingsIcon = ({ size = 24, color = '#000' }: { size?: number; color?: string }) => (
  <Svg viewBox="0 0 24 24" width={size} height={size}>
    <Path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" fill={color} />
  </Svg>
);
