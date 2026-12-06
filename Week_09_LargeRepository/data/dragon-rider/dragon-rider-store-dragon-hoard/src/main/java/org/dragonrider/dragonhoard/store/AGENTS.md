# store

- Feature/property stores create and update typed document wrappers containing domain JSON; local helpers manage document revisions and removal.
- `EventStoreDragonHoard.saveEvent` updates an existing UUID document or creates one on `DocumentNotFoundException`. Inspect other audit methods separately rather than assuming complete query support.
