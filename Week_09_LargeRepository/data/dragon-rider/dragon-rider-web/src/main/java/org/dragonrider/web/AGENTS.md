# web

- `DragonRiderServlet.init` initializes the core instance, template engine and controllers. `DragonRiderDispatcherServlet` routes requests to static resources, operations and named views.
- Unknown views select the 404 view; GET routing sets response encoding and controller HTML content types. Keep controller registration aligned with view names/resources.
