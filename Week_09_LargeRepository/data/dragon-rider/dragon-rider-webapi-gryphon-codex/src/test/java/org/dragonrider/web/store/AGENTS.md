# store

- `RelicVaultHttpTest` starts a JerseyTest-backed API and runs inherited feature-store contracts through `RelicVaultHttp` at `http://localhost:9998/dragonrider`.
- Teardown stops the test server; `RelicVaultHttpTestIT` supplies the underlying resource-test application fixture.
