# dragon-rider-core

- Core JAR containing `DragonRider`, feature/property contracts, built-in strategies, caches, audit repositories and in-memory/JDBC implementations.
- The POM declares its JUnit, HSQLDB, DBCP, Mockito, Spring JDBC and Jackson dependencies with test scope; avoid making optional integrations mandatory for core.
- Core tests are under `src/test/java/org/dragonrider/test`; parser/SQL fixtures are in `src/test/resources`, while schemas and DDL shipped to consumers are in `src/main/resources`.
