# mapper

- `FeatureDocumentBuilder` and `PropertyDocumentBuilder` construct field/filter documents for Mongo operations.
- `MongoFeatureMapper` and `MongoPropertyMapper` restore typed domain metadata; `MongoEventMapper.toStore` parses event JSON into a `Document` and restores fields explicitly on reads. Preserve numeric types as well as field names.
