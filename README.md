# NetConnectPro

NetConnectPro is a web application for discovering and managing business partners in Morocco. It includes a partner directory, collaboration requests, messaging, account management, dashboards, and optional AI recommendations.

## Requirements

- Python 3.11 or newer
- Node.js 20 or newer
- Docker Desktop (optional, for the container setup)

## Run locally

1. Copy the backend template and set a private signing key:

   Windows PowerShell:

       Copy-Item .env.example .env
       python -c "import secrets; print(secrets.token_hex(32))"

   Put the generated value in the SECRET_KEY line in .env. Keep .env private; it is ignored by Git.

2. Start the backend in one terminal:

       cd backend
       py -m venv .venv
       .\.venv\Scripts\Activate.ps1
       python -m pip install -r requirements.txt
       uvicorn main:app --reload --port 8000

   On macOS or Linux, use python3 -m venv .venv and source .venv/bin/activate.

3. Start the frontend in a second terminal:

       cd frontend
       npm ci
       npm run dev

4. Open http://localhost:5173. A new local SQLite database is created automatically. You can create an account or use the visitor mode.

The Hugging Face and Mistral API tokens are optional. AI features need the corresponding token in the private .env file.

## Docker

Copy .env.example to .env, replace SECRET_KEY with a unique random value, then run:

    docker compose up --build

Open http://localhost:3000. The database is stored in a private Docker volume. This setup uses SQLite. To use another database, set DATABASE_URL in your private .env file and configure that database separately.

## Local demo data

From the backend directory, run python seed.py to generate sample companies and local demo users. This resets the local database. If DEMO_PASSWORD is blank, the script creates a random password and prints it to that terminal. Use the script only with a local development database, never a production database.

## License

The supplied project did not contain a LICENSE file. Public visibility alone does not grant permission to reuse the code. Add a license only after the project rights holders agree.