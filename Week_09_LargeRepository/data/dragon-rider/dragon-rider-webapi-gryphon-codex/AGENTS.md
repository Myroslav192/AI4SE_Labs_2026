# dragon-rider-webapi-gryphon-codex

- Jersey 2 application/filter integration and HTTP feature/property stores. The POM excludes webapi’s JSR311 API and declares JAX-RS 2.0.1 plus Jersey/Grizzly/Jackson dependencies.
- The Surefire override enables failures, assertions and per-test forking with configured heap arguments; inherited `*IT` phase separation still matters.
- Tests include mocked filters, Grizzly/Jersey resource scenarios and HTTP-store contracts. This module hosts the API contract defined in `dragon-rider-webapi`.
