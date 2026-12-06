# cache

- `DragonRiderRuneCofferManager` implements core caching through JCache providers/managers and separate typed feature/property caches.
- Cache creation checks for an existing named cache before creating one with the supplied configuration. Provider class names and native-cache access are part of initialization behavior.
