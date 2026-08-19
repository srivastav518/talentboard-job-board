# TalentBoard — Full-Stack Job Board

A production-oriented starter job board built with **React 19 + Vite**, **Node.js + Express**, and **PostgreSQL**.

## Included
- Responsive home page with featured jobs
- Search/filter job listings
- Job detail pages
- Employer registration/login, dashboard, job posting and application status management
- Candidate registration/login, application dashboard and resume upload
- PDF/DOC/DOCX resume upload with 5 MB limit
- JWT authentication + bcrypt password hashing
- PostgreSQL relational schema and indexes
- Email confirmation/update infrastructure via Nodemailer/SMTP
- Mobile responsive UI

## Run locally
### 1. Database
Create a PostgreSQL database named `jobboard`, then run:
`psql -d jobboard -f server/sql/schema.sql`

### 2. Backend
`cd server`
`copy .env.example .env` (Windows) or `cp .env.example .env` (macOS/Linux)
Set `DATABASE_URL` and a strong `JWT_SECRET`.
Then:
`npm install`
`npm run dev`

### 3. Frontend
In another terminal:
`cd client`
`npm install`
`npm run dev`

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Production hardening to add before deployment
- HTTPS and secure cookie-based refresh tokens
- Rate limiting and account lockout
- CSRF protection if using cookies
- Malware scanning for uploaded resumes and object storage instead of local disk
- Structured validation (e.g. Zod/Joi) and centralized error handling
- Pagination and full-text search for large datasets
- Audit logs, password reset and email verification
- Cloud deployment, managed PostgreSQL, object storage, backups and monitoring
