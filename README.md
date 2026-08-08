# CampusConnect

CampusConnect is implemented as the requested Spring Boot microservices project:

`service-registry` (Eureka, 8761) → `api-gateway` (8080) → `auth-service` (8081), `academic-service` (8082), `assignment-service` (8083), and `notice-service` (8084).

## Run order

1. Execute `Database/schema.sql` in MySQL.
2. Set the datasource username/password in each service `application.properties` if they differ from `root`/`root`.
3. From `Backend`, run `mvn clean install`.
4. From `Backend`, start the packaged services with `powershell.exe -ExecutionPolicy Bypass -File .\start-all.ps1`.
5. From `Frontend`, run `npm install` and `npm run dev`.

To check the packaged backend without starting duplicate processes, run:

`powershell.exe -ExecutionPolicy Bypass -File .\start-all.ps1 -CheckOnly`

The startup script launches the registry first, waits for all business services to register with Eureka, and then launches the gateway.

Hibernate uses `ddl-auto=validate`; the supplied schema remains the database source of truth.

## API surface through the gateway

- `POST /api/auth/login` — authenticate and receive JWT, user information, and role.
- `/api/academic/**` — branches, semesters, subjects, branch-subject assignments, students, faculty, and faculty-subject assignments.
- `/api/assignments/**` — create/list assignments and submit/list submissions.
- `/api/notes/**` — upload and list notes.
- `/api/notices/**` — create and list notices.

Protected gateway routes require `Authorization: Bearer <token>`. The gateway validates the JWT before forwarding; the auth service uses BCrypt for password authentication.
