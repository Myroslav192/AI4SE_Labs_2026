# store

- `TreasuryLedger` handles features/roles/groups, `CustodyLedger` handles typed properties and `AuditLedger` handles audit events through Spring `JdbcTemplate`.
- Schema creation checks table existence before issuing core query-builder DDL. Keep configurable prefix/schema handling aligned across these stores.
