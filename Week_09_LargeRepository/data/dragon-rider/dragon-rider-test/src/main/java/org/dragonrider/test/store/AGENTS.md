# store

- `RelicVaultTestSupport` supplies inherited feature CRUD, group, role and invalid-input checks for storage adapters.
- Concrete tests provide `initStore`; `enablePause` defaults to zero and lets implementations account for delayed persistence visibility.
