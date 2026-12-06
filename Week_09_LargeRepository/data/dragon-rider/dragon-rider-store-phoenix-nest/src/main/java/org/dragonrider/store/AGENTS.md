# store

- Feature and property stores use prefixed keys plus Redis sets for name/group/role bookkeeping and JSON/domain conversion.
- `EventRepositoryPhoenixNest.saveEvent` assigns the timestamp string as event UUID and writes serialized events to a sorted set keyed by time/action. Preserve that identifier/query relationship.
- Jedis resources are returned in `finally`; keep pool lifecycle separate from per-operation connections.
