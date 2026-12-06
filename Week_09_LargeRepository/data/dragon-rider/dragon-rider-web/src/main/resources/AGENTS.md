# resources

- Embedded CSS/JavaScript and `{SERVLET_CONTEXT}` HTML templates support `HeraldServlet`; the dispatcher UI uses separate `views` and `static` subtrees.
- `dragon-rider-messages*.properties` supplies default/en/de/es/fr/ja/pt_BR bundles with shared message keys. Preserve encoding and fallback relationships when changing labels.
- `dragon-rider.xml` defines console feature flags; `jetty.xml` contains server configuration with HTTP/secure-port defaults. These files are packaged inputs, not evidence that a server was started.
