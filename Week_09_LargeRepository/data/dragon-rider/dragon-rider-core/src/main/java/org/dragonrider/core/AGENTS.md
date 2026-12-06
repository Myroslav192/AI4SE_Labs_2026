# core

- `Feature` holds a nonempty UID, enabled state, group, permissions, optional `ToggleDoctrine` and custom typed properties. The one-argument constructor starts disabled.
- `RelicVault` defines feature CRUD, group and role operations. `ToggleDoctrine` receives a feature name, store and `ToggleContext` for evaluation.
- `ToggleContext` carries named typed execution values, including required-value accessors; preserve validation when extending context handling.
