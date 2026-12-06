# dragon-rider-store-willow-ledger

- Spring JDBC implementations of core feature, property and event repositories; the POM declares Spring JDBC/context and test-scoped HSQLDB.
- `TreasuryLedger`, `CustodyLedger` and `AuditLedger` share core SQL conventions via `JdbcQueryBuilder`, with local Spring row mappers.
