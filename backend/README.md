# Backend (Express + Prisma + Postgres + Stripe)

## 1) Start Postgres (recommended)
From project root:
```bash
docker compose up -d
```

PGAdmin: http://localhost:5050 (admin@local.com / admin)

## 2) Setup backend
```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run db:push
npm run dev
```

- Health: GET /health
- Stripe checkout: POST /api/checkout-session
- Stripe webhook: POST /api/stripe-webhook
- Admin orders: GET /api/admin/orders (header: x-admin-token)
- Update status: PATCH /api/admin/orders/:id/status
