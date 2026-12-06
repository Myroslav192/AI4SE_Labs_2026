# document

- Lombok-annotated feature/property/event documents extend the common document base and hold a `type` discriminator plus JSON payload string.
- Payload fields are named `feature`, `property` and `event`; stores use domain JSON rather than flattening every domain field into the document wrapper.
