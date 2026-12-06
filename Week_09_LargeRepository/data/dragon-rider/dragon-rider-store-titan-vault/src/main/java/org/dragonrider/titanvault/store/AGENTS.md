# store

- `RelicVaultTitanVault` and `PropertyStoreTitanVault` use configured buckets for core CRUD and metadata operations.
- Property schema creation throws `UnsupportedOperationException` because buckets are not created by this driver path. `EventRepositoryTitanVault` does not implement `EventRepository`; it prints results from a view query.
