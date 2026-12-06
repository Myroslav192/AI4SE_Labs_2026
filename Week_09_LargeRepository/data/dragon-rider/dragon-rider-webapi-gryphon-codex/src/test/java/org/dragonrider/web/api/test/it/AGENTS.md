# it

- `AbstractWebResourceTestIT` uses JerseyTest and an in-memory core instance to exercise feature/store/group endpoints over HTTP.
- Separate suites cover GET/DELETE, POST operations, PUT create/update of permissions/groups and feature checks with parameters; secured cases test API keys, Basic credentials and read-only access.
- Some IT-suffixed classes are configuration/helpers rather than assertion suites. Preserve application setup and shared fixture reset across requests.
