# Task Tracker

A full stack task app with a web app (React + TypeScript), a mobile app (React Native + Expo), and REST APIs in FastAPI, Flask and Node.js (Express + TypeScript, JWT login), all on PostgreSQL.

## Backend
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
API docs: http://127.0.0.1:8000/docs

## Flask backend (alternative)
Same API built with Flask, so you can compare FastAPI and Flask.
```
cd backend-flask
pip install -r requirements.txt
python app.py
```

## Node.js API (Express + TypeScript, JWT auth)
```
cd backend-node
npm install
npm run dev        # http://localhost:4000
npm test           # smoke test with an in-memory PostgreSQL
```
Endpoints: POST /auth/register, POST /auth/login, then GET/POST/PATCH/DELETE /tasks with `Authorization: Bearer <token>`.

## Mobile app (React Native + Expo)
```
cd mobile-app
npm install
npx expo start     # scan the QR code with the Expo Go app
```
Set `API_URL` in `mobile-app/src/api.ts` to your computer's local IP (or EC2 IP).

## Deploy to AWS
See docs/deploy-aws-ec2.md.

## Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Tech
- Backend: FastAPI (and a Flask version), SQLAlchemy, Pydantic, PostgreSQL
- Frontend: React, TypeScript, Vite
- Mobile: React Native, Expo
- Node API: Express, TypeScript, JWT, bcrypt, pg
- APIs: GET /tasks, POST /tasks, PATCH /tasks/{id}, DELETE /tasks/{id}
