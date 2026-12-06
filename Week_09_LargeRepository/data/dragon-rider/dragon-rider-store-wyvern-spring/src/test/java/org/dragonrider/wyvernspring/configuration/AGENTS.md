# configuration

- `ESConfigurationTest` is Spring test configuration: it builds an `ElasticsearchTemplate` and a transport client from host and port properties.
- It is wiring code, not a standalone assertion suite despite its class name.
