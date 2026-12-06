# dragon-rider-store-council-seal

- Consul key/value adapters for core feature/property stores; the POM declares Orbitz `consul-client`, JSON utilities and embedded-consul for tests.
- `CouncilSealConnection` implements the core key/value driver; concrete stores reuse generic key/value CRUD with JSON mappings.
