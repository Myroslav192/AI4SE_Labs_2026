# store

- `RelicVaultRuneCoffer` and `PropertyStoreRuneCoffer` implement core store operations using the shared JCache manager.
- Reads translate missing cache entries into core not-found exceptions; creates reject duplicates. Preserve role/group and typed-property behavior in provider subclasses.
