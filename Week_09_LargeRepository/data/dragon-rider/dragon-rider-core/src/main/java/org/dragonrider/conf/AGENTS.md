# conf

- `XmlParser.parseConfigurationFile` reads feature and property sections into `XmlConfig`; duplicate top-level sections are rejected.
- Feature parsing supports groups, roles, custom properties and strategy parameters; export methods return UTF-8 streams. Coordinate format changes with the core XSDs and parser fixtures.
- `XmlParserErrorHandler` implements SAX warning/error callbacks. Treat invalid-input tests as part of the parser contract.
