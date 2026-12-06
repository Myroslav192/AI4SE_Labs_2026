# filter

- Mock-based tests cover absent/invalid/expired API keys, authentication headers and authorization annotation handling.
- `MockResourceClass` supplies `@DenyAll`, `@PermitAll`, `@RolesAllowed("USER")` and unannotated methods. Keep annotation precedence and error expectations together.
