# resources

- Versioned `dragon-rider-*.xsd` files define feature/property XML layouts; earlier schemas use a `features` root while later ones describe `dragon-rider` configuration.
- `schema-ddl.sql` defines prefixed feature, role, property, custom-property and audit tables; `schema-drop.sql` drops dependent tables before features. `schema-ddl-db2.sql` is a separate schema-qualified variant.
