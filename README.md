# debbie

Debbie Akomolafe portfolio — `frontend` + `backend`.

```text
debbie/
├── frontend/         # Public site (Vite + React) → :5173
│   └── admin/        # CMS + analytics → :5174
├── backend/          # API (Express + MongoDB + UploadThing) → :4000
├── .env
└── package.json
```

## Setup

```bash
cp .env.example .env
npm install
npm run db:seed
```

`db:seed` bootstraps the admin user and site settings if missing, and restores portfolio content only when those collections are empty. It never wipes existing data.

## Run

```bash
npm run dev:backend
npm run dev:frontend
```

Admin auth and dashboard are on the same app (port **5173**):

- Register: http://localhost:5173/admin/register
- Login: http://localhost:5173/admin/login
- Dashboard: http://localhost:5173/admin

### Admin login

- Email: `admin@debbieakomolafe.com`
- Password: `ChangeMeStrongPass123!`

Change these in `.env` before production. You can also create an account at `/admin/register`.

### Contact → WhatsApp

Send Message saves the enquiry to MongoDB (admin **Messages** tab) and opens a `wa.me` chat to `WHATSAPP_ADMIN_TO` with the message prefilled. No WhatsApp Business API token is used.
