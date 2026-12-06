# api

- `DragonRiderJacksonMapper` is a JAX-RS `ContextResolver<ObjectMapper>` based on the shared custom mapper.
- `DragonRiderSwaggerConfiguration` creates a shared `BeanConfig`, scans `org.dragonrider.web.api.resources` and registers it with `ScannerFactory`. Keep scan scope aligned with resource packages.
