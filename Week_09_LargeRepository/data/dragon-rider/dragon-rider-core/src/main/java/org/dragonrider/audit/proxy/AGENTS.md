# proxy

- `RelicVaultAuditProxy` and `PropertyStoreAuditProxy` delegate store operations and publish corresponding events through the owning `DragonRider`.
- Mutations measure duration with `System.nanoTime`; feature and property actions include target identifiers and, for property writes, the value. Preserve delegation and event metadata together.
