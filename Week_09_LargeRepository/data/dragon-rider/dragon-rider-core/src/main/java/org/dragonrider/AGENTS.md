# dragonrider

- `DragonRider.check` reads the feature, checks its enabled state, applies configured user permissions and then its `ToggleDoctrine`; it publishes a check event when audit is enabled.
- `DragonRider.java` coordinates the separate feature, property, authorization, cache and event components. Preserve their interfaces when changing the facade.
