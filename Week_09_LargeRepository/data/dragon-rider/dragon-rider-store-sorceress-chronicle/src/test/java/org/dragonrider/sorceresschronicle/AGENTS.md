# sorceresschronicle

- Suites start the embedded Cassandra helper, connect to `127.0.0.1:9142` and create the keyspace/schema before inherited contract checks.
- Additional tests exercise connection constructors, credentials, missing hosts, query builders, mappings and event TTL accessors. Retain the embedded-service setup boundary.
