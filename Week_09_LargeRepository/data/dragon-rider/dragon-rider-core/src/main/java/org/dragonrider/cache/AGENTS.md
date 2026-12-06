# cache

- `DragonRiderCacheProxy` implements both feature and property store contracts around separate target stores and a `DRAGONRIDERCacheManager`.
- `InMemoryCacheEntry` tracks insertion time and TTL; `InMemoryCacheManager` maintains feature and property caches separately.
- `Store2CachePollingScheduler` and `Store2CachePollingWorker` refresh from stores. Polling must be initialized before `startPolling`; retain lifecycle cleanup when adding callers.
