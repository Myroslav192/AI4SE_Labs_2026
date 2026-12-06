# utils

- `FileUtils` loads classpath text/bytes, resizes images and emits base64 data; preserve stream handling and UTF-8 text conversion.
- `WebUtils` reads cookies/session attributes without creating a session and creates one only for a non-null attribute write. Null writes remove an attribute from an existing session.
