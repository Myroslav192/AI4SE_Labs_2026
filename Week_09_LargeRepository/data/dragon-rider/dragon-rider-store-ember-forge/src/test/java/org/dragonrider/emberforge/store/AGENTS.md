# store

- Feature and property tests instantiate the engine-backed stores, import `dragonrider.xml` by lookup string and reuse the published store contracts.
- Each class starts and closes its engine; compare lookup strings with the actual resource filenames before execution.
