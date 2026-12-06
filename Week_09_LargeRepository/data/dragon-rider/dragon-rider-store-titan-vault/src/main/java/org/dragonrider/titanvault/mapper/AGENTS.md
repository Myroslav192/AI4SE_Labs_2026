# mapper

- Feature/property mappers convert core JSON to Couchbase `JsonDocument`, using the domain UID/name as document ID.
- Stored content adds `_class` metadata; reads delegate to JSON parsers. Null documents/domain values map to null.
