# dragon-rider-store-wyvern-spring

- Elasticsearch adapter using Jest HTTP actions and Gson conversion; the POM declares Elasticsearch 1.7.5 and Jest 6.3.1.
- Production converters/query builders are separate from stores. Test-only Spring Data configuration and an embedded node helper live under `src/test/java`.
