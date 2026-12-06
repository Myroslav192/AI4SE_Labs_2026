# emberforge

- `DragonRiderCacheManagerEmberForge` extends the shared JCache manager and supplies `EmberForgeCachingProviderImpl`.
- Provider initialization rejects a missing engine instance; preserve explicit engine ownership when constructing this manager.
