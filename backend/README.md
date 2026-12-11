# LogiDesk Backend (v1.1 MVP)

**Məsul:** Cəlil  
**Tech Stack:** Node.js 20, TypeScript, Fastify v5, Prisma ORM v6 (`PostgreSQL 16`), Zod, `bcryptjs`, `jsonwebtoken`.

## Команды

- `npm run dev` — локальный сервер с hot-reload (`tsx watch src/server.ts`)
- `npm run build` — компиляция `src/` и `prisma/seed.ts` в `dist/`
- `npm start` — запуск production-сборки (`node dist/server.js`)
- `npm test` — интеграционные тесты Sprint 1 (`tsx --test tests/sprint1.test.ts`)
- `npm run prisma:generate` — генерация Prisma Client
- `npm run prisma:deploy` — применение миграций (`prisma migrate deploy`)
- `npm run db:seed` — создание начальных `ADMIN` аккаунтов (`Məhəmməd Qiyasov` и `Cəlil`)

## Архитектура

```text
backend/
├── prisma/
│   ├── schema.prisma           # 11 ENUM-типов и 10 таблиц (multi-tenant broker_id)
│   ├── migrations/             # Начальная SQL-миграция PostgreSQL
│   └── seed.ts                 # Идемпотентный seed админов
├── src/
│   ├── config/                 # Валидация ENV (Zod) и Prisma singleton
│   ├── utils/                  # API response envelope, JWT, crypto, phone, cookies
│   ├── middlewares/            # Error handler, JWT + ACTIVE check, ADMIN role guard
│   ├── validators/             # Zod-схемы запросов и query-параметров
│   ├── services/               # Бизнес-логика Auth, Admin, Drivers, Clients
│   ├── controllers/            # HTTP-обработчики Fastify
│   ├── routes/                 # Регистрация маршрутов и rate-limiting
│   ├── app.ts                  # Конфигурация Fastify (trustProxy, helmet, cors, cookie, rate-limit)
│   └── server.ts               # Подключение к БД и graceful shutdown (SIGTERM/SIGINT)
├── tests/
│   └── sprint1.test.ts         # Набор тестов Sprint 1
└── Dockerfile                  # Multi-stage образ (node:20-alpine)
```

Полная инструкция по локальному запуску и деплою на Northflank приведена в корневом [README.md](../README.md).
Также см.:
- [Texniki Sənədləşmə (v1.1)](../docs/TECHNICAL_SPEC.md)
- [API Contract (v1.1)](../docs/API_CONTRACT.md)
