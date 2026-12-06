# repository

- `EventRepository` is the persistence/query boundary; `AbstractEventRepository` turns hit-count maps into pie and bar charts.
- `InMemoryEventRepository` stores bounded events; `SettlementLedger` implements JDBC persistence with a `DataSource` and `JdbcQueryBuilder`. Query/purge and time-series methods belong to the same contract.
