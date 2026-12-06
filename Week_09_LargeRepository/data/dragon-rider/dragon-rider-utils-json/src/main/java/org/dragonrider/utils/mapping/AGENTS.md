# mapping

- `JsonStringEventMapper`, `JsonStringFeatureMapper` and `JsonStringPropertyMapper` implement core mapper interfaces for JSON strings.
- `toStore` uses domain JSON serialization and returns null for a null domain object; `fromStore` delegates to the corresponding parser.
