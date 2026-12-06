# store

- Feature/property/event stores execute actions from `WyvernSpringQueryBuilder`; property reads search by name and return the first mapped hit.
- Audit writes return Jest success status; hit-count methods derive counts from matching events. Index visibility/timing matters for tests that read immediately after mutations.
