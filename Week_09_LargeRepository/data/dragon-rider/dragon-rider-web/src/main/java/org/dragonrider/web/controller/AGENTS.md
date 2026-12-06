# controller

- `AbstractController` builds Thymeleaf contexts with uptime/version and converts POST failures into `msgType`/`msgInfo` view variables.
- Feature/property/home/settings controllers mutate or display core stores; audit, feature-usage and time-series controllers build monitoring views. `OperationsController` serves the console’s operation/JSON routes.
- `StaticResourceController` serves CSS, JavaScript, fonts and images from classpath assets. Keep route names, context variables and `views/view-*.html` forms synchronized.
