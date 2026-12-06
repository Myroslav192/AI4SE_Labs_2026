# store

- `CoreRelicVaultTestSupport` defines feature CRUD, validation, roles and group expectations shared by concrete stores.
- In-memory tests exercise XML/map initialization; `RelicLedger` suites cover JDBC errors, prefix/schema variants, invalid data and XML setup. `JdbcFeatureDataSourceTest` covers data-source configuration.
