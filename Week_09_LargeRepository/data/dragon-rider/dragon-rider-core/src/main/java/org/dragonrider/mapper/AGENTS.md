# mapper

- `Mapper<JAVA_OBJ, STORE_OBJ>` defines conversion between domain objects and storage representations.
- `FeatureMapper`, `EventMapper` and `PropertyMapper` specialize that contract for adapters; avoid binding these interfaces to a particular driver type.
