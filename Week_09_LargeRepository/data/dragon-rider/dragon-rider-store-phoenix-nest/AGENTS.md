# dragon-rider-store-phoenix-nest

- Redis adapter using Jedis 3.2.0 with feature/property stores, audit persistence and a cache manager.
- The POM starts Redis at `pre-integration-test`, shuts it down at `post-integration-test`, and configures Failsafe. Tests are named `*IT` and require that service lifecycle.
