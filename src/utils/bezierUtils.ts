import { easingPresets, EasingPreset } from "./easingPresets";

export interface BezierPoints {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PRESET_MATCH_THRESHOLD = 0.015;

export function findMatchingPreset(points: BezierPoints): EasingPreset | null {
  let best: EasingPreset | null = null;
  let bestDist = Infinity;

  for (const preset of easingPresets) {
    const dx1 = points.x1 - preset.x1;
    const dy1 = points.y1 - preset.y1;
    const dx2 = points.x2 - preset.x2;
    const dy2 = points.y2 - preset.y2;
    const dist = Math.sqrt(dx1 * dx1 + dy1 * dy1 + dx2 * dx2 + dy2 * dy2);
    if (dist < bestDist) {
      bestDist = dist;
      best = preset;
    }
  }

  return bestDist <= PRESET_MATCH_THRESHOLD ? best : null;
}

export function formatNumber(n: number, digits = 3): string {
  const rounded = Math.round(n * Math.pow(10, digits)) / Math.pow(10, digits);
  if (Number.isInteger(rounded)) return rounded.toString();
  return rounded.toFixed(digits).replace(/\.?0+$/, "");
}

export function buildCubicBezierString(points: BezierPoints): string {
  return `cubic-bezier(${formatNumber(points.x1)}, ${formatNumber(points.y1)}, ${formatNumber(points.x2)}, ${formatNumber(points.y2)})`;
}

export function buildFullCssTiming(
  points: BezierPoints,
  duration: number,
): string {
  const preset = findMatchingPreset(points);
  const timing = preset ? preset.name : buildCubicBezierString(points);
  return `transition-timing-function: ${timing};\ntransition-duration: ${formatNumber(duration, 2)}s;`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}
