# cache

- `AbstractCacheManagerJUnitTest` initializes a supplied cache manager and clears feature/property caches after tests.
- Inherited tests check insertion, duplicate puts, eviction and clearing; concrete modules supply `getCacheManager()`.
