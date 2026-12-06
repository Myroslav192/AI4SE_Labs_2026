# source

- `DragonRiderPropertySource` enumerates core property names and returns property objects; a missing name yields null.
- `DragonRiderPropertySourceLocator.locate` supplies this source during bootstrap, and `DragonRiderBootstrapConfiguration` registers the locator bean. Keep registration strings aligned with actual packages.
