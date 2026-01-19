
import React from 'react';
import { VehicleType, SystemConfig } from './types';

export const INITIAL_CONFIG: SystemConfig = {
  generationFees: {
    [VehicleType.FOUR_WHEELER]: 25,
    [VehicleType.AUTO]: 20,
    [VehicleType.BATTERY_AUTO]: 15,
  },
  unlockFeePerVehicle: 50,
};

export const VEHICLE_LABELS: Record<VehicleType, { en: string; hi: string }> = {
  [VehicleType.FOUR_WHEELER]: { en: 'Four Wheeler', hi: 'चार पहिया' },
  [VehicleType.AUTO]: { en: 'Auto Rickshaw', hi: 'ऑटो रिक्शा' },
  [VehicleType.BATTERY_AUTO]: { en: 'Battery Auto', hi: 'बैटरी ऑटो' },
};

export const VEHICLE_ICONS: Record<VehicleType, React.ReactNode> = {
  [VehicleType.FOUR_WHEELER]: React.createElement(
    'svg',
    { className: "w-8 h-8", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement('path', { d: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12.4V16c0 .6.4 1 1 1h2" }),
    React.createElement('circle', { cx: "7", cy: "17", r: "2" }),
    React.createElement('circle', { cx: "17", cy: "17", r: "2" }),
    React.createElement('path', { d: "M9 17h6" })
  ),
  [VehicleType.AUTO]: React.createElement(
    'svg',
    { className: "w-8 h-8", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement('path', { d: "M5 17h14M5 13h14M7 9l2-4h6l2 4M4 17h16c1 0 2-.9 2-2v-3c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v3c0 1.1.9 2 2 2z" }),
    React.createElement('circle', { cx: "7", cy: "17", r: "2" }),
    React.createElement('circle', { cx: "17", cy: "17", r: "2" }),
    React.createElement('path', { d: "M12 9v4" })
  ),
  [VehicleType.BATTERY_AUTO]: React.createElement(
    'svg',
    { className: "w-8 h-8", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" },
    React.createElement('path', { d: "M5 17h14M5 13h14M7 9l2-4h6l2 4M4 17h16c1 0 2-.9 2-2v-3c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v3c0 1.1.9 2 2 2z" }),
    React.createElement('circle', { cx: "7", cy: "17", r: "2" }),
    React.createElement('circle', { cx: "17", cy: "17", r: "2" }),
    React.createElement('path', { d: "M11 11l2-2-1-2 2-2", className: "text-yellow-500", strokeWidth: "2" }),
    React.createElement('rect', { x: "10", y: "10", width: "4", height: "2", rx: "0.5", fill: "currentColor", opacity: "0.3" })
  )
};
