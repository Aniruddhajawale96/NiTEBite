# 🍜 NiTEBite — Maggi & Fries

Cloud kitchen ordering platform. Customers order online, kitchen prepares, delivery happens.

## Stack
- **Backend**: Python 3.12 + FastAPI
- **Database**: PostgreSQL + SQLAlchemy (async)
- **Cache / Queue**: Redis + Celery
- **Auth**: Phone OTP via Fast2SMS + JWT
- **Real-time**: WebSockets
- **Containers**: Docker + Docker Compose

## Monorepo Structure
```
NITEBITE/
├── apps/
│   ├── backend/       ← FastAPI app
│   └── frontend/      ← Framer / custom frontend
├── docker-compose.yml
├── .env.example
└── README.md
```

## Getting Started

```bash
cp .env.example .env
# fill in your secrets in .env
docker-compose up --build
```

API docs available at: `http://localhost:8000/docs`
