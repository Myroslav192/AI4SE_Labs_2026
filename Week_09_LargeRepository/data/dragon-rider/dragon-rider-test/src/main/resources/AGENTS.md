# resources

- `test-dragon-rider-features.xml` is a published fixture used by reusable suites and module tests.
- `logback-test.xml` and `logback.xml` configure console logging with different Spring logger levels. The parent JAR plugin excludes `**/logback.xml` from packaged JARs; distinguish source resources from artifact contents.
