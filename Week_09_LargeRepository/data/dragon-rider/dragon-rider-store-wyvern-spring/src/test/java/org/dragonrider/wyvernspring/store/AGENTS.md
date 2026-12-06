# store

- Shared store suites use an embedded node plus Jest connections to `http://localhost:9200` and close the node afterward.
- Feature tests override the visibility pause; selected audit/property checks are ignored. Preserve asynchronous-index timing and do not claim ignored cases are covered.
