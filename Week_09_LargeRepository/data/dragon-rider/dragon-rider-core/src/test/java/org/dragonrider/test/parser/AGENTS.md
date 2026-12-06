# parser

- Parser tests load matching XML fixtures from `src/test/resources` and inspect features, permissions, strategies and typed properties.
- `FeatureXmlParserTest` includes import/export and missing-attribute cases; `XmlParserTest` covers malformed sections and invalid property/strategy definitions. Invalid fixtures are intentional.
