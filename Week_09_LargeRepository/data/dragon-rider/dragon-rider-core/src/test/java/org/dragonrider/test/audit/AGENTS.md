# audit

- `AbstractEventRepositoryTest` supplies event generation and query/chart/purge checks shared by in-memory and JDBC suites.
- Proxy tests reuse feature/property store contracts; `AuditBeanTest` checks event builders, counts and chart beans. `EventWorkerTest` exercises worker and publisher error paths.
- Schema-focused `SettlementLedger` tests create an HSQL-backed repository and inspect table creation.
