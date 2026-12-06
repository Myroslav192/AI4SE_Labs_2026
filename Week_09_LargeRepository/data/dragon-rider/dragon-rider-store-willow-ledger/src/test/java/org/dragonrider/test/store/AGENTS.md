# store

- Shared feature/property/event support suites are instantiated with embedded HSQL data sources and Spring JDBC stores.
- Separate tests cover prefixed/named schemas, XML data sources, schema creation and missing data-source errors. Teardown shuts down embedded databases.
