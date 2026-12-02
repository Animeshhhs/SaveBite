# Build
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
# Cached until pom.xml changes, so later builds skip the downloads
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

# Run
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system savebite
COPY --from=build /app/target/*.jar app.jar
USER savebite
EXPOSE 8080
# Sized to fit hosts with 512 MB of memory
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=50 -XX:MaxMetaspaceSize=160m -XX:+UseSerialGC -Xss512k"
CMD ["java", "-jar", "app.jar"]
