import os
import json
from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from .database import Base, engine, get_db
from .models import ExperimentRecord, LearningNote, MistakeRecord, Progress
from .services import mock_tutor, run_code

ROOT = Path(__file__).resolve().parents[2]
RESOURCE_DIR = Path(os.environ.get("APP_RESOURCE_DIR", ROOT))
COURSES = json.loads((RESOURCE_DIR / "data" / "courses.json").read_text(encoding="utf-8"))
# Phase files are overlays: old lessons remain intact while richer material replaces
# selected days. This makes gradual curriculum expansion safe and reversible.
PHASE1 = json.loads((RESOURCE_DIR / "data" / "courses_phase1.json").read_text(encoding="utf-8"))
overrides = {item["day"]: item for item in PHASE1["days"]}
COURSES["days"] = [overrides.get(item["day"], item) for item in COURSES["days"]]
COURSES["schema_version"] = 2
Base.metadata.create_all(bind=engine)
app = FastAPI(title="AI-30-Day-Learning-System", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class ProgressInput(BaseModel):
    status: str = Field(pattern="^(not_started|in_progress|completed)$")
    score: int = Field(0, ge=0, le=100)
class CodeInput(BaseModel): code: str
class TutorInput(BaseModel): question: str; context: str = ""
class NoteInput(BaseModel): day: int = Field(ge=1, le=30); content: str = Field(min_length=1, max_length=5000)
class ExperimentInput(BaseModel): day: int = Field(ge=1, le=30); code: str; output: str = ""; success: bool = True
class MistakeInput(BaseModel): day: int = Field(ge=1, le=30); question: str; user_answer: str = ""; correct_answer: str

@app.get("/api/health")
def health():
    import torch
    return {"status": "ok", "device": "cuda" if torch.cuda.is_available() else "cpu"}
@app.get("/api/courses")
def courses(): return COURSES
@app.get("/api/courses/{day}")
def course(day: int):
    item = next((c for c in COURSES["days"] if c["day"] == day), None)
    if not item: raise HTTPException(404, "课程不存在")
    return item
@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    saved = {x.day: x for x in db.query(Progress).all()}
    done = sum(x.status == "completed" for x in saved.values())
    current = next((d for d in range(1, 31) if d not in saved or saved[d].status != "completed"), 30)
    levels = ["探索者", "学习者", "实践者", "建模者", "AI 创造者"]
    return {"current_day": current, "completed": done, "percent": round(done / 30 * 100), "level": levels[min(4, done // 6)], "progress": [{"day": d, "status": saved[d].status if d in saved else "not_started"} for d in range(1,31)]}
@app.put("/api/progress/{day}")
def update_progress(day: int, body: ProgressInput, db: Session = Depends(get_db)):
    if not 1 <= day <= 30: raise HTTPException(400, "day 必须为 1–30")
    row = db.query(Progress).filter_by(day=day).first() or Progress(day=day)
    row.status, row.score = body.status, body.score; db.add(row); db.commit()
    return {"ok": True}
@app.post("/api/run-code")
def execute(body: CodeInput): return run_code(body.code)
@app.post("/api/tutor")
def tutor(body: TutorInput): return {"answer": mock_tutor(body.question, body.context), "provider": "mock"}
@app.post("/api/notes")
def save_note(body: NoteInput, db: Session = Depends(get_db)):
    db.add(LearningNote(**body.model_dump())); db.commit(); return {"ok": True}
@app.get("/api/notes/{day}")
def notes(day: int, db: Session = Depends(get_db)):
    return [{"id": x.id, "content": x.content, "created_at": x.created_at} for x in db.query(LearningNote).filter_by(day=day).order_by(LearningNote.created_at.desc()).all()]
@app.post("/api/experiments")
def save_experiment(body: ExperimentInput, db: Session = Depends(get_db)):
    row = ExperimentRecord(day=body.day, code=body.code, output=body.output, success=str(body.success).lower())
    db.add(row); db.commit(); return {"ok": True, "id": row.id}
@app.get("/api/experiments/{day}")
def experiments(day: int, db: Session = Depends(get_db)):
    return [{"id": x.id, "output": x.output, "success": x.success, "created_at": x.created_at} for x in db.query(ExperimentRecord).filter_by(day=day).order_by(ExperimentRecord.created_at.desc()).limit(10)]
@app.post("/api/mistakes")
def save_mistake(body: MistakeInput, db: Session = Depends(get_db)):
    db.add(MistakeRecord(**body.model_dump())); db.commit(); return {"ok": True}
@app.get("/api/mistakes/{day}")
def mistakes(day: int, db: Session = Depends(get_db)):
    return [{"id": x.id, "question": x.question, "user_answer": x.user_answer, "correct_answer": x.correct_answer} for x in db.query(MistakeRecord).filter_by(day=day).all()]

# Docker copies Vite's production files here. Development continues to use Vite on 5173.
STATIC = Path(os.environ.get("APP_STATIC_DIR", ROOT / "frontend_dist"))
if STATIC.exists():
    app.mount("/", StaticFiles(directory=STATIC, html=True), name="frontend")
