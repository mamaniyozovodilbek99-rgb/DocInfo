# Android pedometer

Use Health Connect aggregate StepsRecord totals over the local calendar day where supported, with explicit READ_STEPS consent. Do not sum overlapping providers or combine browser estimates with native totals. Check SDK availability and permissions on every resume. Return null for unavailable or unauthorized data. A fallback using TYPE_STEP_COUNTER requires ACTIVITY_RECOGNITION permission, reboot-aware baselines and a compliant foreground service if continuous collection is requested. Do not claim locked-screen coverage until verified on hardware. Keep the iOS bridge unchanged.

Acceptance: permission denial/revocation, no provider, midnight/time-zone change, reboot, process restart, locked-screen walking, duplicate sources, and comparison against device totals. Build a debug APK before production release. No store account is required for debug APK installation.

Status: design only; Android native implementation and build pending.
