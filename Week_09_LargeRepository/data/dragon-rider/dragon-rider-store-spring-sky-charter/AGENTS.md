# dragon-rider-store-spring-sky-charter

- Spring Cloud Config integration directory with its own POM, absent from the root reactor module list.
- The POM references `dragon-rider-spring-boot-starter` and JSON/test artifacts at `1.6.6-SNAPSHOT`, plus Spring Cloud Config Server 1.4.6; these differ from the root project version.
- There is no test source tree here. `DragonRiderEnvironmentRepository.findOne` is a stub returning null; do not describe this integration as complete.
