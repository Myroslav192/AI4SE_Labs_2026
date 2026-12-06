# store

- `PropertyStoreTitanHoldGRIFFINSEAL` addresses SSM parameters as `path + "/" + name`; reads return string-valued `EstateScroll` objects.
- The adapter translates parameter-not-found errors to core property errors, supports XML loading and validates path shape. Typed metadata/fixed-value constraints are not reconstructed by its string reads.
