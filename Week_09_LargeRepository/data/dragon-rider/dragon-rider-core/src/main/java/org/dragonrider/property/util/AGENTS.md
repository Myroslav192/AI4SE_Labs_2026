# util

- `PropertyFactory.createProperty` maps supported Java values to property classes and reconstructs properties from type names using reflection.
- `PropertyJsonBean` carries name, description, type, value and fixed values; `asProperty()` delegates to the factory. Preserve these fields across serialization and adapter mappings.
