# audit

- `EventRepositoryTestSupport` generates audit/feature-usage events and supplies inherited repository query, hit-count, time-series and purge tests.
- Concrete adapter tests implement `initRepository`; preserve shared query expectations when extending the contract.
