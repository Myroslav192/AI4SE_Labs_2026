# mapper

- Feature/property/event mappers construct HBase `Put` rows using UID/name identifiers and convert result columns back to domain objects.
- Feature columns include enabled state, description, group, roles and strategy/custom data. Preserve byte encoding and column-family distinctions when changing persisted fields.
