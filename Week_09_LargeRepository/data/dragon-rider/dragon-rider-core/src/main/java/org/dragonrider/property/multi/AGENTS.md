# multi

- Abstract list, set and map properties expose Java collection interfaces over property values.
- `AbstractPropertyMultiValued` parses delimited strings with a default comma separator; list/set subclasses choose their collection representation. `AbstractPropertyMap.value()` rejects an uninitialized value.
