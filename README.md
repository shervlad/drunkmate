# DrunkMate 🍺

Tinder for drunks. Swipe on people nearby, match with fellow drinkers, and get a vibration alert when someone with a similar drunk personality is within 200 meters.

## Features

- **Drunk profile quiz** — 12 questions about your drinking personality
- **Card swiping** — swipe right to cheer, left to pass
- **Matching** — mutual right swipes create a match
- **Proximity alerts** — phone vibrates when a similar drunk is within 200m (cosine similarity ≥ 0.8)
- **Heatmap** — Google Maps heatmap showing drunk hotspots nearby
- **Real-time chat** — WebSocket chat with your matches

## Architecture

```
drunkmate/
├── backend/          # FastAPI server (Python)
│   ├── app/
│   │   ├── domain/           # Entities, value objects, interfaces
│   │   ├── application/      # Use cases
│   │   ├── infrastructure/   # DB models, Redis, proximity monitor
│   │   └── presentation/     # REST routes, WebSocket handlers
│   ├── Dockerfile
│   ├── fly.toml              # Fly.io deployment config
│   └── requirements.txt
├── mobile/           # React Native + Expo (TypeScript)
│   ├── app/          # Expo Router file-based routing
│   │   ├── (tabs)/   # Main tabs: Discover, Matches, Map, Profile
│   │   ├── auth/     # Login / Register screens
│   │   └── chat/     # Match chat screen
│   ├── hooks/        # useLocation, useProximityAlert
│   ├── services/     # Axios API client, WebSocket client
│   └── stores/       # Zustand auth store
└── docker-compose.yml  # PostgreSQL + PostGIS + Redis (local dev)
```

## Tech Stack

| Layer | Technology |
|---|---|
| API | FastAPI + Python 3.11 |
| Database | PostgreSQL 16 + PostGIS (spatial queries) |
| Cache / Geo | Redis (GEORADIUS for proximity) |
| Mobile | React Native + Expo SDK 55 (TypeScript) |
| Auth | JWT + bcrypt |
| Matching | Cosine similarity on 12-dim profile vectors |
| Deployment | Fly.io (API) + Supabase (DB) + Upstash (Redis) |
| Maps | Google Maps (react-native-maps) |

## Getting Started

### Backend (local dev)

**Requirements:** Docker, Python 3.11+, conda or venv

```bash
# Start PostgreSQL + Redis
cd drunkmate
docker compose up -d

# Install dependencies
cd backend
pip install -r requirements.txt

# Start server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

API docs available at `http://localhost:8000/docs`

### Mobile

**Requirements:** Node.js 18+, Android SDK, a physical Android device or emulator

```bash
cd mobile
npm install --legacy-peer-deps

# Set server URL
# Edit constants/config.ts → API_BASE_URL

# Run on connected device
npx expo run:android
```

### Build release APK

```bash
cd mobile/android
./gradlew assembleRelease
# Output: app/build/outputs/apk/release/app-release.apk
```

> **Note:** Requires a signing keystore at `android/app/drunkmate.keystore`. Generate with:
> ```bash
> keytool -genkeypair -v -storetype PKCS12 -keystore android/app/drunkmate.keystore \
>   -alias drunkmate -keyalg RSA -keysize 2048 -validity 10000 \
>   -storepass YOUR_PASSWORD -keypass YOUR_PASSWORD
> ```
> Then update `android/app/build.gradle` with your keystore credentials.

## Cloud Deployment

The server is deployed on [Fly.io](https://fly.io) at `https://drunkmate-api.fly.dev`.

### Redeploy

```bash
cd backend
fly deploy
```

### Environment variables (set via `fly secrets set`)

| Variable | Description |
|---|---|
| `DRUNKMATE_DATABASE_URL` | PostgreSQL connection string (asyncpg) |
| `DRUNKMATE_REDIS_URL` | Redis connection string |
| `DRUNKMATE_SECRET_KEY` | JWT signing secret |

### Database setup (Supabase)

Enable PostGIS in your Supabase project's SQL editor:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Tables are created automatically on first server startup.

## How matching works

1. Each user answers 12 quiz questions on drink preferences and personality
2. Answers are normalized to `[0, 1]` and stored as a 12-dimensional vector
3. Similarity between two users = cosine similarity of their vectors
4. A background task runs every 10 seconds, checks all active users via Redis GEORADIUS
5. If two users are within 200m **and** similarity ≥ 0.8 **and** no alert in last 30 min → WebSocket push → phone vibrates

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/profile/me` | Get own profile |
| POST | `/api/profile/quiz` | Submit quiz answers |
| POST | `/api/location` | Update current location |
| GET | `/api/discover` | Get nearby drinkers sorted by similarity |
| POST | `/api/swipe` | Swipe right/left on a user |
| GET | `/api/matches` | List all matches |
| GET | `/api/matches/{id}/messages` | Get chat messages |
| POST | `/api/matches/{id}/messages` | Send a message |
| GET | `/api/heatmap` | Get heatmap cluster data |
| WS | `/ws/proximity` | Real-time proximity alerts |
| WS | `/ws/chat/{match_id}` | Real-time chat |

## Installing on Android

1. Enable **Install from unknown sources** in Android settings
2. Transfer `DrunkMate.apk` to the device (Telegram, Google Drive, USB, etc.)
3. Tap the APK to install
