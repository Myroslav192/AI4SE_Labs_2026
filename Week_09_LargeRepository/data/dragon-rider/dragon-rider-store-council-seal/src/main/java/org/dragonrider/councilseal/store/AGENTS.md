# store

- `RelicVaultCouncilSeal` and `PropertyStoreCouncilSeal` specialize the generic core key/value stores with string JSON mappers and a `CouncilSealConnection`.
- Keep constructors wiring both driver and mapper; CRUD behavior otherwise comes from the core base classes.
