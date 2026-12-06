# runecoffer

- `EmberForgeCachingManagerImpl.createCache` names the cache, selects transactional atomicity and calls the engine’s `getOrCreateCache`.
- `EmberForgeCachingProviderImpl` wraps that manager and closes the engine from its `close` overloads; optional features report unsupported.
