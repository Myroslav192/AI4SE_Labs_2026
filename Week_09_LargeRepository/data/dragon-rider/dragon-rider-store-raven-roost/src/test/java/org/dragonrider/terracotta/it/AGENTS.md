# it

- `RelicVaultTerracottaTestIT` builds a native cache configuration with a Terracotta URL and memory limits before reusing feature-store checks.
- This distributed test has a service boundary beyond local in-memory cache tests; inspect its endpoint and `tc-config.xml`.
