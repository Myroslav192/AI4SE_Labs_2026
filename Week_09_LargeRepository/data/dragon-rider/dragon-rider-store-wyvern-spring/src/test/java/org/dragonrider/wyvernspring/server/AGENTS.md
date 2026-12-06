# server

- `EmbeddedWyvernSpringServer` is a test helper with a builder for cluster name, data path and health settings, returning a started node.
- Callers own the returned node and close it in their fixture teardown.
