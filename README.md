# BlogSpace

Full-stack blog app built with Express.js and PostgreSQL.

## Project Structure

```text
testproject/
├─ src/
│  ├─ config/
│  ├─ controllers/
│  ├─ database/
│  ├─ middleware/
│  ├─ routes/
│  ├─ services/
│  ├─ utils/
│  └─ app.js
├─ public/
│  ├─ templates/
│  ├─ css/
│  └─ js/
├─ database/
│  └─ schema.sql
└─ server.js
```

## Requirements

- Node.js
- PostgreSQL

## Setup

1. Create a PostgreSQL database named `blogspace`.
2. Copy `.env.example` to `.env`.
3. Update `DATABASE_URL` in `.env` if your PostgreSQL user, password, host, port, or database name is different.
4. Install dependencies:

```powershell
npm install
```

5. Start the app:

```powershell
npm start
```

Open `http://localhost:3000`.

The server creates the required tables automatically on startup.

You can also inspect the SQL schema in `database/schema.sql`.

## Development

Run unit tests:

```powershell
npm test
```

Run syntax checks:

```powershell
npm run check
```

Recommended workflow:

1. Create or update a small feature.
2. Run `npm test`.
3. Run `npm run check`.
4. Commit only when checks pass.

## Email Verification

Registration uses a 6-digit email verification code.

The code is sent to the email address through SMTP. Registration will not continue until SMTP is configured.
Set these variables in `.env`:

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email-user
SMTP_PASS=your-email-password
MAIL_FROM=BlogSpace <no-reply@example.com>
```
