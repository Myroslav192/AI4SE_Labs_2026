# thymeleaf

- `DRAGONRIDERDialect` and conditional visibility processors provide enable/disable attribute integration.
- The enable processor currently constructs a new `DragonRider` for evaluation rather than obtaining an application instance; do not assume injected-store behavior.
- This package’s `CustomMessageResolver` reads UTF-8 message properties and closes its readers/streams; a second resolver also exists in `web/console`.
