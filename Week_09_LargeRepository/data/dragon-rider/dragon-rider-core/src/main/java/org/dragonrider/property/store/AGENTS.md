# store

- `PropertyStore` defines typed property CRUD; `AbstractPropertyStore` provides XML import, default-value reads and shared validation.
- `InMemoryPropertyStore` loads maps/XML into memory; `EstateLedger` persists through JDBC and `JdbcPropertyMapper` reconstructs properties from result sets.
- `EstateLedger.createSchema` checks table existence using its `JdbcQueryBuilder` before creating the property table. Align SQL changes with core DDL and JDBC tests.
