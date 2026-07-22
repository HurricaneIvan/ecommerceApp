# syntax=docker/dockerfile:1
# Base images pulled via the gcr.io Docker Hub mirror — this host cannot reach
# the default Docker Hub blob CDN.
FROM mirror.gcr.io/library/maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# Cache the Maven repo across builds and retry flaky/truncated downloads.
RUN --mount=type=cache,target=/root/.m2 \
    mvn -q -Dmaven.wagon.http.retryHandler.count=5 clean package -DskipTests

FROM mirror.gcr.io/library/eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8083
ENTRYPOINT ["java", "-jar", "app.jar"]
