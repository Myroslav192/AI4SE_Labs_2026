# dragon-rider-test

- Publishes reusable JUnit test support as a normal JAR: its abstract suites and assertion helpers intentionally live in `src/main/java`.
- The POM makes core, JUnit and logging available to consumers; HSQLDB, Mockito and Spring JDBC are test dependencies for validating this support library.
