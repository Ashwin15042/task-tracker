"""Flask version of the Task Tracker API.

Same endpoints as the FastAPI backend, so the same React frontend can use it.
Run: python app.py  (starts on http://127.0.0.1:8000)
"""
import os

from flask import Flask, jsonify, request, abort
from flask_cors import CORS
from sqlalchemy import create_engine, Column, Integer, String, Boolean
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/tasktracker"
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    done = Column(Boolean, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "done": self.done}


Base.metadata.create_all(engine)

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])


@app.get("/tasks")
def list_tasks():
    with SessionLocal() as db:
        tasks = db.query(Task).order_by(Task.id).all()
        return jsonify([t.to_dict() for t in tasks])


@app.post("/tasks")
def create_task():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        abort(400, description="title is required")
    with SessionLocal() as db:
        task = Task(title=title)
        db.add(task)
        db.commit()
        db.refresh(task)
        return jsonify(task.to_dict()), 201


@app.patch("/tasks/<int:task_id>")
def update_task(task_id):
    data = request.get_json(silent=True) or {}
    with SessionLocal() as db:
        task = db.get(Task, task_id)
        if task is None:
            abort(404, description="Task not found")
        if "title" in data:
            task.title = data["title"]
        if "done" in data:
            task.done = bool(data["done"])
        db.commit()
        db.refresh(task)
        return jsonify(task.to_dict())


@app.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    with SessionLocal() as db:
        task = db.get(Task, task_id)
        if task is None:
            abort(404, description="Task not found")
        db.delete(task)
        db.commit()
        return "", 204


@app.errorhandler(400)
@app.errorhandler(404)
def handle_error(err):
    return jsonify({"detail": err.description}), err.code


if __name__ == "__main__":
    app.run(port=8000, debug=True)
