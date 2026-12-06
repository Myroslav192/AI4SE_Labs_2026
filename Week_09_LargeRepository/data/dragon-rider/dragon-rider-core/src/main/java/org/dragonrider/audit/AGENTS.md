# audit

- `Event` records UUID, timestamp, host, source, user, action and target information; `EventBuilder` supplies fluent feature/group/property construction.
- `EventPublisher` and `EventWorker` submit repository writes asynchronously; rejection handling and thread creation are separate classes.
- `EventQueryDefinition.match` filters events; `EventSeries` bounds an ordered event set and calculates average duration. Chart, proxy and repository subpackages use these shared objects.
