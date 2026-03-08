# Frontend (Next.js + Tailwind)

## Setup
```bash
npm install
cp .env.example .env
npm run dev
```

- Frontend: http://localhost:3000
- Needs backend at `NEXT_PUBLIC_API_BASE_URL` (default http://localhost:4000)
- Admin: /admin/login (token-based for demo)

## Customer Login
- Customer login page: /login
- Logout: /logout
- OAuth: Set Google/Facebook keys in `.env` to enable social login.
