# store

- `RelicVaultEmberForge` and `PropertyStoreEmberForge` extend rune-coffer stores, configuring the local engine-backed cache manager.
- Feature/property CRUD is inherited; adapt provider construction here rather than duplicating the shared store logic.
