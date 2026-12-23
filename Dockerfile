# ---------- Build stage: compile and package the Spring Boot jar ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
# Download dependencies first so they are cached between builds
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package && cp target/*.jar app.jar

# ---------- Run stage: small JRE image, non-root user ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --uid 1001 spring && mkdir -p /app/uploads && chown -R spring /app
USER spring
COPY --from=build /app/app.jar app.jar
EXPOSE 8080
# All secrets come from environment variables (see .env.example); none are baked into the image.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
