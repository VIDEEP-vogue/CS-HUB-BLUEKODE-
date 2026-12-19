# CS:house-hub

Full-stack web application for tracking inter-house standings (**Prithvi**, **Vaayu**, **Agni**, **Aakash**) and school sports/cultural archives.

## Tech Stack

- **Backend:** FastAPI, Uvicorn, PyJWT, SQLite (WAL mode)
- **Frontend:** React 18, Vite, React Router
- **Database:** SQLite (`database/schema.sql`, `database/seed.sql`)

## Setup

1. Create a `.env` file in the project root from `.env.example` and set a real `JWT_SECRET_KEY`.
2. Ensure Python dependencies are installed in `backend/.venv` and Node packages are installed in `frontend/`.

## Running the App

Run the backend and frontend in two separate terminals:

### 1. Backend (Port 8000)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000