# rowmapper

- Spring `RowMapper` implementations reconstruct features, events, custom properties, role information and `HitCountDto` aggregation rows.
- Event/custom-property mappers delegate to core JDBC mappers; preserve query column names and the hit-count mapper configuration when changing SQL.
