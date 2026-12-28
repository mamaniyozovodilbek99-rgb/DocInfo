import type { PluginListenerHandle } from '@capacitor/core';

export type MotionPermission = 'authorized' | 'notDetermined' | 'denied' | 'restricted' | 'unknown';
export interface PedometerSnapshot {
  available: boolean;
  platform: 'ios';
  source: 'ios-cmpedometer';
  permission: MotionPermission;
  /** Local Gregorian calendar date; periodStart is the corresponding absolute instant. */
  date: string;
  timeZone: string;
  periodStart: string;
  /** Null means no authorized/current-day result; null must not be shown as zero. */
  steps: number | null;
  updatedAt: string | null;
  trackingEnabled: boolean;
  /** Whether this app is currently receiving live callbacks; false while suspended. */
  liveUpdates: boolean;
  /** OS historical queries are available with permission; no claim of powered-off tracking. */
  backgroundHistoryAvailable: boolean;
  historicalDays: 7;
  error?: 'query-failed' | 'live-update-failed';
}
export interface ShifoPedometerPlugin {
  available(): Promise<PedometerSnapshot>;
  permission(): Promise<PedometerSnapshot>;
  /** Call from an explicit user action; the first Core Motion query triggers iOS consent. */
  requestPermission(): Promise<PedometerSnapshot>;
  /** Permission must already be authorized. Starts live callbacks and queries today's OS total. */
  start(): Promise<PedometerSnapshot>;
  /** Stops app updates; does not delete OS history or change system Motion & Fitness settings. */
  stop(): Promise<PedometerSnapshot>;
  getToday(): Promise<PedometerSnapshot>;
  addListener(eventName: 'stepsChanged', listener: (snapshot: PedometerSnapshot) => void): Promise<PluginListenerHandle>;
}
export declare const ShifoPedometer: ShifoPedometerPlugin;

export interface ShifoNativeStepsAdapter {
  /** Synchronous bridge/platform check; use available() to check physical-device support. */
  isAvailable(): boolean;
  available(): Promise<PedometerSnapshot>;
  permission(): Promise<PedometerSnapshot>;
  requestPermission(): Promise<PedometerSnapshot>;
  start(): Promise<PedometerSnapshot>;
  stop(): Promise<PedometerSnapshot>;
  getToday(): Promise<PedometerSnapshot>;
  cachedToday(): Readonly<PedometerSnapshot> | null;
  subscribe(listener: (snapshot: Readonly<PedometerSnapshot>) => void): Promise<() => void>;
  /** Removes this adapter's listener and lifecycle handlers; does not stop the native provider. */
  destroy(): Promise<void>;
}
declare global { interface Window { ShifoNativeSteps?: ShifoNativeStepsAdapter; } }
