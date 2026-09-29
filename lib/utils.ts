/**
 * Formats a frame number into a padded string (e.g. 1 -> "0001")
 */
export function formatFrameNumber(index: number, padLength = 4): string {
  return String(index).padStart(padLength, '0');
}

/**
 * Clamps a number between a minimum and maximum value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between two values
 */
export function lerp(start: number, end: number, t: number): number {
  return start * (1 - t) + end * t;
}

/**
 * Safe classnames utility
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
