# store

- `RelicVaultHttp` and `PropertyStoreHttp` implement core store contracts by calling the REST API and parsing JSON responses.
- Feature reads translate HTTP 404 to `FeatureNotFoundException` and other failures to access errors; property existence distinguishes 200/404. Preserve those mappings alongside group/role/schema endpoints.
