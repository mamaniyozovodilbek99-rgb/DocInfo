# ShifoTop iPhone pedometer bridge

This package connects the existing ShifoTop steps panel to **iOS Core Motion (`CMPedometer`)** inside a signed Capacitor 8 app. Safari and the installed web PWA continue to use the separate foreground `DeviceMotionEvent` estimator. Installing website files on Vercel does not install this native plugin on an iPhone.

The source, JavaScript adapter, and staged web host are included. **The Swift target has not been compiled with Xcode, signed, installed, or tested on a physical iPhone in this workspace.** A successful JavaScript bundle or simulated bridge test does not establish real sensor accuracy or locked-screen recovery.

## What happens when the screen locks

The plugin reads the OS-generated total from the current **local midnight** to now. Apple retains up to seven days of pedometer history. On returning to the app, the plugin queries today's history again, which can recover steps the phone recorded while this app was suspended. It does not keep JavaScript or app callbacks running continuously during suspension. Apple explicitly states that live pedometer callback delivery stops while an app is suspended. [Apple: CMPedometer](https://developer.apple.com/documentation/coremotion/cmpedometer), [historical queries](https://developer.apple.com/documentation/coremotion/cmpedometer/querypedometerdata(from:to:withhandler:)), [live updates](https://developer.apple.com/documentation/coremotion/cmpedometer/startupdates(from:withhandler:)).

The user must grant Motion & Fitness access, carry the phone, and keep the system's relevant motion capabilities enabled. The total is a sensor estimate, not a clinical measurement or a promise to count every movement. There is no claim of counting while the phone is powered off. No background execution mode is requested to simulate continuous app execution.

Pressing **Connect / refresh** starts app live updates after consent and reads today's OS total. **Stop updates** stops this app's live subscription; it does not disable iPhone Motion & Fitness, erase OS history, or reset today's total. A fresh process starts with live updates off, but can read authorized history. The displayed daily total may therefore include steps taken before pressing Connect.

## Contents

| Path | Purpose |
| --- | --- |
| `ios/Sources/ShifoPedometerPlugin/ShifoPedometerPlugin.swift` | Permission-aware Swift bridge, local-day queries, live callbacks, resume handling |
| `Package.swift` | Capacitor 8 Swift Package Manager target, iOS 15 minimum |
| `index.js`, `index.d.ts` | Typed plugin registration and snapshot contract |
| `web/shifo-native-steps-adapter.js` | Copyable browser adapter; no web/native total addition |
| `example-host/` | Host configuration and build that stages the existing web app |
| `tests/adapter.test.cjs` | Bridge adapter tests with simulated native responses |

Android is not implemented in this package. The native provider is selected only on iOS with an installed `ShifoPedometer` plugin.

## Build an iPhone app

Capacitor 8 requires Node.js 22 or newer and **macOS with Xcode 26 or newer** for the iOS build. The default integration here uses Swift Package Manager. See [Capacitor environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup), [iOS guide](https://capacitorjs.com/docs/v8/ios), and [SPM guide](https://capacitorjs.com/docs/v8/ios/spm).

1. On the Mac, open `native/pedometer/example-host/capacitor.config.json` and replace `com.example.shifotop` with the bundle identifier owned by the intended Apple developer team. Confirm the app name.
2. In a terminal, from the repository root, run:

   ```sh
   cd native/pedometer/example-host
   npm ci
   npm run build
   npm run ios:add
   npm run ios:sync
   npm run ios:open
   ```

   Run `ios:add` once per fresh generated host. Subsequent web changes use `ios:sync`, then rebuild in Xcode. `npm run build` copies `shifotop/Shifotop` into **only** `example-host/www`, bundles the native bootstrap, and inserts it before the first existing script in both `index.html` and `free-home.html`. It supports the homepage's implicit `<head>`. It does not modify the original website files.

3. In the generated iOS app's `Info.plist` (normally `ios/App/App/Info.plist`), add a clear usage description before running any motion query:

   ```xml
   <key>NSMotionUsageDescription</key>
   <string>ShifoTop uses your iPhone's motion data to show today's steps and refresh the count when you return to the app.</string>
   ```

   Localize this string with `InfoPlist.strings` for the supported languages before distribution. Apple requires this key for motion access. The plugin checks for it and rejects with `MISSING_USAGE_DESCRIPTION` instead of knowingly calling a protected motion API without it. [Apple motion privacy key](https://developer.apple.com/documentation/bundleresources/information-property-list/nsmotionusagedescription).

4. In Xcode's **Signing & Capabilities**, select the intended developer team and valid bundle identifier. Resolve the local plugin and Capacitor Swift packages. Use the physical iPhone 16 Pro Max as the run destination, enable Developer Mode if Xcode requests it, and authorize the normal development signing/trust flow.
5. Run the app on the phone, open Steps, press Connect / refresh, and grant Motion & Fitness access. Review the hardware acceptance checks below. TestFlight/App Store distribution additionally requires the appropriate Apple account, signing, archive, and distribution setup.

The host intentionally loads **bundled local web assets**; do not set `server.url` to an arbitrary remote site in production. Review the web app's navigation policy before distribution so untrusted navigation cannot become trusted app content. No API token, provisioning certificate, or signing identity is included here.

The supplied privacy manifest declares no tracking, collected data, or required-reason API use by **this plugin**. It does not replace the host app's privacy disclosures or declarations needed by other SDKs. This plugin does not upload sensor data, persist counts to `UserDefaults`, request HealthKit access, or query personal health records.

## Provider and UI integration

`example-host/native-entry.js` imports `@capacitor/core`, registers `ShifoPedometer`, exposes the native plugin to the adapter, then emits `shifotop:native-ready`. The generated `shifo-native-bootstrap.js` is a **synchronous local script before all existing app scripts**. It must run before `assets/shifo-steps-v41.js`; placing a deferred bootstrap before a synchronous body script would give the wrong execution order.

The existing web module selects its provider once at initialization:

- A Capacitor native iOS host with `ShifoNativeSteps.isAvailable()` uses `NativeSession` and source `ios-cmpedometer`.
- An ordinary browser or host without that installed iOS plugin uses source `device-motion`.
- A denied native permission is displayed as denied. The module does not silently switch to a browser counter to hide that denial.

The existing UI API is preserved:

```js
window.ShifoSteps.open({ onClose(reason) { /* existing route callback */ } });
const snapshot = window.ShifoSteps.today(); // synchronous latest snapshot
window.addEventListener('shifotop:steps', event => {
  const { source, steps, goal, status } = event.detail;
  // steps === null means current native data is not known: render "—".
});
```

The native result is authoritative for the native display. **Never add, max-merge, or import foreground browser steps into the OS total.** The browser's existing storage is consulted only for the independent goal while native mode is selected. Missing, unauthorized, stale-day, or failed native data is not converted into a successful zero-step reading. The homepage must also display `—` for a native `steps: null` snapshot.

The native UI checks existing permission and refreshes already-authorized history without prompting on initialization, visible-page return, and panel open. Only the explicit Connect / refresh button invokes `requestPermission()` when the state is `notDetermined`, followed by `start()` if authorized. A pause during a pending consent operation invalidates that start. The panel's Uzbek, Russian, and English text switches to the native explanation; the web-only text continues to describe the foreground limitation.

### Adapter API

```ts
window.ShifoNativeSteps.isAvailable(): boolean; // bridge + iOS, no permission prompt
window.ShifoNativeSteps.available(): Promise<PedometerSnapshot>; // physical capability
window.ShifoNativeSteps.permission(): Promise<PedometerSnapshot>; // inspect only
window.ShifoNativeSteps.requestPermission(): Promise<PedometerSnapshot>;
window.ShifoNativeSteps.start(): Promise<PedometerSnapshot>;
window.ShifoNativeSteps.stop(): Promise<PedometerSnapshot>;
window.ShifoNativeSteps.getToday(): Promise<PedometerSnapshot>;
window.ShifoNativeSteps.cachedToday(): Readonly<PedometerSnapshot> | null;
window.ShifoNativeSteps.subscribe(callback): Promise<() => void>;
window.ShifoNativeSteps.destroy(): Promise<void>;
```

`isAvailable()` is a synchronous bridge check. It does not establish hardware support; inspect the `available` result field. `destroy()` removes only the adapter's native listener and lifecycle handlers; it does not stop the native provider or affect another subscriber. The returned unsubscribe function removes that callback. Page hide removes the owned listener, and page show attaches it again and refreshes already-authorized history. One native listener is shared by adapter subscribers.

Native snapshots include:

```ts
{
  source: 'ios-cmpedometer', platform: 'ios', available: boolean,
  permission: 'authorized' | 'notDetermined' | 'denied' | 'restricted' | 'unknown',
  date: 'YYYY-MM-DD', timeZone: string, periodStart: string,
  steps: number | null, updatedAt: string | null,
  trackingEnabled: boolean, liveUpdates: boolean,
  backgroundHistoryAvailable: boolean, historicalDays: 7,
  error?: 'query-failed' | 'live-update-failed'
}
```

`periodStart` and `updatedAt` are ISO timestamps. The date follows the local Gregorian calendar. Async results are accepted only for the current local day, and older query results cannot replace a newer cumulative result. Live-update errors and history-query errors are surfaced, not replaced with generated counts. The adapter emits `shifotop:native-steps` and `shifotop:native-steps-error` events in addition to callback subscriptions.

## Validation

From the repository root:

```sh
node --test tests/shifo-steps-v41.test.cjs native/pedometer/tests/adapter.test.cjs
node --check shifotop/Shifotop/assets/shifo-steps-v41.js
cd native/pedometer/example-host
npm run build
```

The tests cover deterministic web walking/noise/isolated-bump/invalid-cadence signals, foreground permission and cleanup, BFCache daily-total reconciliation, native platform selection, OS/web count separation, denied/unknown native data, consent cancellation, history refresh on resume, day changes, listener deduplication, and late listener cleanup. Native responses in those tests are fixtures, not measurements from a phone.

In this Linux workspace, the combined steps/adapter suite passed **34 tests**. Dependency installation, the actual staged web build, `cap add ios`, and `cap sync ios` completed successfully. The generated host discovered the plugin class and references the matching `ShifotopPedometer` SPM product. Both real HTML pages were checked to have the synchronous native bootstrap first, with their remaining source content unchanged. The privacy manifest parses as a valid plist. These checks prepare and wire the native project; they do **not** compile Swift or verify a signed iPhone build.

### Required physical-device acceptance

Before calling the iPhone version ready:

1. Confirm denied/restricted/not-determined permissions display honestly; no native number appears before an authorized result. Grant access from the explicit button and confirm the shown total comes from Core Motion.
2. Walk with the phone in a pocket, check a manual reference, and document the observed sensor estimate. Do not require an exact one-to-one count from a system estimator.
3. Record the displayed total, lock the phone, walk, then unlock and reopen. Verify a fresh OS history query reflects the recorded activity, including when the app was suspended. Confirm no claim of live background UI updates is made.
4. Repeat after normal app process termination/relaunch, a day change, and a time-zone change. Confirm today's count is not added to yesterday's or to the web counter.
5. Stop updates, then reopen: system history may still advance, while the app's live subscription remains off until explicitly started. Revoke Motion & Fitness permission in Settings and verify the next read no longer presents stale authorized data.
6. Check navigation between homepage/catalogue, Back/Escape where applicable, goal persistence, light/dark modes, and all three languages on the actual iPhone.

## Official implementation references

- [Apple CMPedometer](https://developer.apple.com/documentation/coremotion/cmpedometer)
- [Apple queryPedometerData](https://developer.apple.com/documentation/coremotion/cmpedometer/querypedometerdata(from:to:withhandler:))
- [Apple startUpdates](https://developer.apple.com/documentation/coremotion/cmpedometer/startupdates(from:withhandler:))
- [Apple NSMotionUsageDescription](https://developer.apple.com/documentation/bundleresources/information-property-list/nsmotionusagedescription)
- [Capacitor 8 iOS plugin guide](https://capacitorjs.com/docs/v8/plugins/ios)
- [Capacitor 8 SPM integration](https://capacitorjs.com/docs/v8/ios/spm)
- [Capacitor 8 environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup)
- [W3C Device Orientation and Motion](https://www.w3.org/TR/orientation-event/) — why the browser provider cannot promise hidden-page tracking
- [MDN DeviceMotionEvent.requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) — browser permission gesture and HTTPS requirements

For a later Android implementation, evaluate [Health Connect phone steps](https://developer.android.com/health-and-fitness/health-connect/features/steps) first on supported Android 14+ extension versions. Its aggregates avoid double-counting overlapping sources. A direct [TYPE_STEP_COUNTER](https://developer.android.com/develop/sensors-and-location/sensors/sensors_motion) fallback needs runtime activity-recognition permission, boot/day baselines, and appropriate [foreground health service](https://developer.android.com/develop/background-work/services/fgs/service-types#health) handling. Those Android components are not shipped or claimed by this iOS package.
