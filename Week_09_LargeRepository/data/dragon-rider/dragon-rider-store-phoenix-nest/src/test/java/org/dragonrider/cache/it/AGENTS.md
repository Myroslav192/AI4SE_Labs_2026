# it

- `RelicVaultWithPhoenixNestCacheTestIT` wraps in-memory feature/property stores in a `DragonRiderCacheProxy` backed by the Redis cache manager.
- It reuses feature contract tests and overrides selected role/group/update cases to inspect cached behavior.
