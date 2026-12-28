import { Capacitor } from '@capacitor/core';
import { ShifoPedometer } from '@shifotop/pedometer';
import '../web/shifo-native-steps-adapter.js';

window.Capacitor = Capacitor;
window.ShifoPedometerPlugin = ShifoPedometer;
window.dispatchEvent(new CustomEvent('shifotop:native-ready', {
  detail: { available: Boolean(window.ShifoNativeSteps?.isAvailable()) }
}));
