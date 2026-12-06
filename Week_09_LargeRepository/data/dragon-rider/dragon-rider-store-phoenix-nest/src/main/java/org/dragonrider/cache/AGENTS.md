# cache

- `DragonRiderCacheManagerPhoenixNest` stores feature/property cache values through Jedis and uses distinct key prefixes.
- Native cached-name listing includes prefixed Redis keys; methods close borrowed Jedis connections in `finally` blocks. Preserve key naming and pool return behavior.
