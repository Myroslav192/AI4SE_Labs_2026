# security

- `DefaultAuthorisationManager` is a configurable test implementation exposing current and complete permission sets.
- Constructors/setters seed permissions for feature checks; its `toJson` returns the class name rather than a full authorization document.
