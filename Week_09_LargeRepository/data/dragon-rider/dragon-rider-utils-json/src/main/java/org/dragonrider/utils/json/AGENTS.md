# json

- `EventJsonParser`, `FeatureJsonParser` and `PropertyJsonParser` reconstruct domain objects and collections from Jackson-parsed JSON.
- Event parsing restores fields such as `id`, `timestamp`, host and action; feature parsing restores permissions and strategies. Invalid JSON is wrapped as `IllegalArgumentException`.
- `DragonRiderCustomObjectMapper` provides shared mapper configuration; preserve core JSON field names across parser changes.
