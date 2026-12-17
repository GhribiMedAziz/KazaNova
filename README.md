# Kazanova — Plateforme Immobilière en Microservices (Équipe Softway)

Projet **Applications Web Distribuées** — 4SSA4 ESPRIT 2026–2027.

## Architecture & Répartition

| Dossier | Port | BDD | Responsable |
| :--- | :---: | :--- | :--- |
| `api-gateway/` | `8080` | — | Med Aziz Ghribi |
| `utilisateur-service/` | `8081` | `db_utilisateur` (`mysql:8.0`) | Med Aziz Ghribi |
| `eureka-server/` | `8761` | — | Yosr Larbech (socle initialisé) |
| `bien-service/` | `8082` | `db_bien` (`postgres:16`) | Yosr Larbech |
| `visite-service/` | `8083` | `db_visite` (`mysql:8.0`) | Emna Ben Ayed |
| `offre-service/` | `8084` | `db_offre` (`mysql:8.0`) | Amr Zoghlami |
| `engagement-service/` | `8085` | `db_engagement` (`mysql:8.0`) | Med Montassar Aoussji |
| `frontend/` | `4200` / `80` | Angular | Toute l'équipe (socle Auth : Med Aziz Ghribi) |

## Démarrage rapide

### Option 1 : Tout lancer avec Docker Compose (recommandé)
```bash
docker compose up --build
```
- **Eureka Dashboard** : http://localhost:8761
- **API Gateway** : http://localhost:8080
- **Swagger UI (`utilisateur-service` via Gateway)** : http://localhost:8080/swagger-ui.html
- **RabbitMQ Management** : http://localhost:15672 (`kazanova` / `kazanova_password`)

### Option 2 : Développer dans IntelliJ IDEA (avec BDD & RabbitMQ dans Docker)
1. Lancer uniquement l'infrastructure (MySQL + RabbitMQ) :
   ```bash
   docker compose up -d db-utilisateur rabbitmq
   ```
2. Dans IntelliJ IDEA (SDK **Java 21** ou **22**), démarrer dans l'ordre :
   1. `eureka-server` (`8761`)
   2. `utilisateur-service` (`8081`) — se connecte automatiquement à `localhost:3311` (`db_utilisateur`) et `localhost:5672` (RabbitMQ)
   3. `api-gateway` (`8080`)
