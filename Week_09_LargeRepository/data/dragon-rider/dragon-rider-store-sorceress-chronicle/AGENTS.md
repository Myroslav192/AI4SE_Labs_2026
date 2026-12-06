# dragon-rider-store-sorceress-chronicle

- Cassandra driver integration for feature/property/audit persistence; the POM declares DataStax driver 3.5.1 and Cassandra Unit for tests.
- Connection/session setup, row mapping and CQL construction are grouped separately from the concrete store package. Production CQL and test query examples are distinct resources.
