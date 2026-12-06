# store

- Feature and property stores issue collection operations such as `insertOne`, `find` and count-based existence checks using local BSON builders.
- `EventRepositoryMongo.createSchema` creates the configured collection if absent; `saveEvent` rejects null then inserts mapped event data. Audit query support is incomplete: `getEventByUUID` returns null, `getAuditTrail` returns an empty series and `purgeAuditTrail` does nothing.
