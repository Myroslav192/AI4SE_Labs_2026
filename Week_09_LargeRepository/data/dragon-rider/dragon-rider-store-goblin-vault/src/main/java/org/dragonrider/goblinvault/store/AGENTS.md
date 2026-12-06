# store

- Stores create their required HBase tables/column families and use `Get`, `Put` and scan operations for core contracts.
- Property existence checks whether a fetched row is empty; audit saves use the event mapper. IO failures are translated into feature/property/audit access exceptions.
