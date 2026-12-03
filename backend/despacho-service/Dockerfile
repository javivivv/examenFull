# ---- Etapa 1: compilar ----
# Se compila DENTRO de Docker con Maven: no hace falta tener Java ni Maven instalados en el computador.
# El contexto de construcción es la carpeta backend/ (ver docker-compose.yml), porque el módulo
# necesita el pom.xml padre.
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /workspace
COPY . .
# La caché de ~/.m2 se reutiliza entre construcciones: las dependencias se descargan una sola vez
RUN --mount=type=cache,target=/root/.m2,sharing=locked \
    mvn -B -pl despacho-service -am clean package -DskipTests

# ---- Etapa 2: ejecutar ----
# Imagen final liviana: solo Java (JRE) y el .jar, sin Maven ni código fuente.
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /workspace/despacho-service/target/*.jar app.jar
EXPOSE 8085
ENTRYPOINT ["java", "-Xms64m", "-Xmx384m", "-jar", "app.jar"]
