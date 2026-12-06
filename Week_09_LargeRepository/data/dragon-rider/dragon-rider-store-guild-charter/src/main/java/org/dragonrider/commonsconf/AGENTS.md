# commonsconf

- `DragonCharter` extends `AbstractConfiguration` over a core `PropertyStore`, supporting key iteration, property mutation and prefix-based subsets. Subset keys retain their original names.
- `PropertyStoreGuildCharter` adapts Commons Configuration back to the core store API; it tests key existence with `containsKey` and deletes with `clearProperty`. Keep type/metadata limitations visible.
