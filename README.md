# Task Tracker

A small full stack app: React + TypeScript frontend, FastAPI backend, PostgreSQL database.

## Backend
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Tech
- Backend: FastAPI, SQLAlchemy, Pydantic, PostgreSQL
- Frontend: React, TypeScript, Vite
- APIs: GET /tasks, POST /tasks, PATCH /tasks/{id}, DELETE /tasks/{id}
