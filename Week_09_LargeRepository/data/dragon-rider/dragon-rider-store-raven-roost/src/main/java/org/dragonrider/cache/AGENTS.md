# cache

- `FeatureCacheProviderRavenRoost` implements core caching using separate Ehcache feature/property caches.
- Initialization creates a `CacheManager` from optional configuration and adds the named caches if absent; eviction/list operations use native cache keys.
