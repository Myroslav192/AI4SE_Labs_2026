# resources

- Resources are rooted at `/dragonrider`, with feature/group operations beneath `/store` and properties beneath `/propertyStore`; annotations define HTTP verbs and paths.
- Feature/property upsert methods compare path IDs with payload IDs, distinguish creation/update responses and translate missing/invalid input to HTTP status codes. Feature checks support GET and parameterized form POST.
- Monitoring and store/cache metadata are separate resources. `RuntimeExceptionMapper` translates domain failures to responses; align path/DTO/status changes with HTTP clients and Jersey integration tests.
