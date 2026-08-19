# Job Board API

## Setup
1. Create PostgreSQL database `jobboard`.
2. Copy `.env.example` to `.env` and set credentials/JWT secret.
3. Run `psql -d jobboard -f sql/schema.sql`.
4. `npm install`
5. `npm run dev`

Resume uploads are limited to PDF/DOC/DOCX and 5 MB. Configure SMTP variables to enable email notifications.
