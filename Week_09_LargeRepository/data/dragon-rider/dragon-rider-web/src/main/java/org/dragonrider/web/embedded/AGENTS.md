# embedded

- `HeraldServlet` is the embedded-console servlet, separate from the dispatcher/Thymeleaf UI. `ConsoleRenderer` expands template placeholders and renders resources/messages.
- `ConsoleOperations` builds features from request fields and supports property updates plus XML import/export. Keep request constants aligned with the embedded HTML templates.
