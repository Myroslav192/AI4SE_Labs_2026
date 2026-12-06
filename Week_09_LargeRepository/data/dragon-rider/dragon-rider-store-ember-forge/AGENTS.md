# dragon-rider-store-ember-forge

- Ignite integration layered on the rune-coffer JCache adapter; the POM declares `ignite-core`.
- Local JCache provider/manager wrappers supply the engine to shared feature/property stores. Tests start an engine with `Ignition.start()` and close it afterward.
