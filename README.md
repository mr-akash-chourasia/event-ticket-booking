# Event ticket booking

Phase 1 project scaffold. The API currently exposes public Actuator health probes only; other routes are denied until later phases. The web app is a placeholder.

## Requirements

Java 21, Maven 3.9+, Docker Desktop/Engine, Node 22, npm, and internet access for first dependency installation. Use local secrets; never commit populated `.env` files.

## Local setup

1. Copy `.env.example` to `.env`, set a unique `POSTGRES_PASSWORD`, then run `docker compose --env-file .env -f infra/compose.dev.yml up -d postgres`.
2. Copy `apps/api/.env.example` to `apps/api/.env`; set `SPRING_DATASOURCE_PASSWORD` to the same value. Export these variables in your shell or IDE (Spring Boot does not load `.env` automatically).
3. From `apps/api`, run `mvn spring-boot:run -Dspring-boot.run.profiles=dev`. Check `http://localhost:8080/actuator/health` and `/actuator/health/readiness`.
4. From `apps/web`, run `npm ci` then `npm run dev`. Open `http://localhost:5173`.

## Verification

From `apps/api`, run `mvn verify` with Docker available for Testcontainers. From `apps/web`, run `npm test` and `npm run build`. CI runs these checks on pushes and pull requests.

Production uses `SPRING_PROFILES_ACTIVE=prod` and requires the same datasource variables from a secret manager. The `.env.example` files contain no credentials. See `docs/IMPLEMENTATION_PHASES.md` for scope and `docs/IMPLEMENTATION_STATUS.md` for verified progress.
