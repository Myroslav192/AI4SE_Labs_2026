# store

- `DragonRiderPropertyStoreSpringConfig` reads from a Spring `PropertySource`; create, delete and clear throw `UnsupportedOperationException` for read-only sources.
- `DragonRiderEnvironmentRepository.findOne` currently returns null. Do not infer server-side configuration lookup behavior from its interface alone.
