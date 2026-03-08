# Restaurant UK Fullstack v2 (Tailwind + Admin + Postgres)

## 0) Start database (Postgres + PGAdmin)
```bash
docker compose up -d
```

## 1) Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## 2) Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```

## Admin
- Go: http://localhost:3000/admin/login
- Use token: backend .env -> ADMIN_TOKEN

## Customer Login
- Go: http://localhost:3000/login
- For Google/Facebook login, set OAuth keys in `frontend/.env`.
