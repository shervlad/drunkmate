# Backend

FastAPI + SQLAlchemy (asyncpg) + GeoAlchemy2 + Redis.

## Layout
```
app/
  domain/         # entities, value objects — no external deps
  application/    # use cases, DTOs/schemas
  infrastructure/ # SQLAlchemy models, Redis services, proximity monitor
  presentation/   # REST routes (routes/), WebSocket handlers (websockets/)
  config.py       # env vars via DRUNKMATE_ prefix
  database.py     # async engine
  main.py         # app init, startup, health endpoint
```

## Key files
- `app/domain/entities/profile.py` — QUIZ_QUESTIONS, profile vector
- `app/domain/values/similarity.py` — cosine similarity
- `app/infrastructure/services/proximity_monitor.py` — background task, runs every 10s
- `app/infrastructure/services/redis_location.py` — GEORADIUS, geo cache
- `app/presentation/auth_utils.py` — bcrypt (NOT passlib, Python 3.13 incompatible)

## Config (env vars)
All prefixed `DRUNKMATE_`. Defaults work for local docker-compose.
Override for prod via `fly secrets set`.
