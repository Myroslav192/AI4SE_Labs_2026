# cache

- `CacheProxyTest` checks target validation and feature/property delegation; `InMemoryCacheTest` checks cache values, eviction and TTL.
- `CacheProxyWithPollingTest` starts a poller, changes the underlying store and waits for refresh. Keep thread cleanup and timing assumptions visible when editing these tests.
