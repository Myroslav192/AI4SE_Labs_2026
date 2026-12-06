# dragon-rider-web

- Servlet administration UI plus JSP tags and Thymeleaf integration, depending on core, Thymeleaf, Commons IO and FileUpload. Servlet/JSP APIs are provided dependencies.
- The dispatcher/controller console and older embedded `HeraldServlet` renderer are separate implementations. Their view/static resources and embedded templates are shipped from `src/main/resources`.
- The only checked-in Java test package covers JSP enable-tag context behavior; there is no broad controller/browser test suite here.
