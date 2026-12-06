# store

- `AbstractRelicVault` supplies XML import, validation and shared group/role mutations; `InMemoryRelicVault` maintains features and rebuilds group membership after changes.
- `RelicLedger` implements feature persistence through a JDBC `DataSource`; `JdbcFeatureMapper` and `JdbcEventMapper` map result sets.
- `JdbcQueryBuilder` constructs feature, role, custom-property, property and audit SQL with configurable table prefix, suffix and schema. Keep table naming consistent across all stores.
