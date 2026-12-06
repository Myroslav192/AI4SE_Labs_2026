# property

- `AbstractPropertyStoreJunitTest` supplies CRUD, fixed-value, invalid-input and default-value checks reused by JDBC and in-memory tests.
- `PropertyTest`, `PropertyFactoryTest` and `MultiValuedPropertyTest` cover conversions and collection properties; `CardinalPoint` is a custom enum property fixture.
- `EstateLedger` suites distinguish SQL errors, prefixed tables and schema creation; embedded HSQL databases are shut down in teardown.
