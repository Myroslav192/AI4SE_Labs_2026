# embedded

- `AbstractEmbeddedGrizzlyIntegrationTest` registers the Jersey servlet/application in a Grizzly web context and manages server start/stop.
- `DRAGONRIDERIntegrationTest` makes a JSON GET request to the API; its body contains no response-status assertion. Avoid overstating that smoke request’s coverage.
