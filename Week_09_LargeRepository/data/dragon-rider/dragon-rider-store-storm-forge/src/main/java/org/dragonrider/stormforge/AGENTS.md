# stormforge

- `CacheManagerStormForge.initCachingProvider` requires a configuration and creates an instance before using `HazelcastServerCachingProvider`.
- It extends `DragonRiderRuneCofferManager`; cache operations come from that shared manager.
