"""Pydantic models for the public catalog: library, PYQs, syllabus, paths, lab, code, updates."""

import uuid
from datetime import datetime, timezone

from pydantic import BaseModel, Field


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- Digital Library ----------
class LibraryItem(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    kind: str  # ebook | notes | cheatsheet | slides
    subject: str
    semester: int
    author: str = ""
    description: str = ""
    pages: int = 0
    rating: float = 4.5
    verified: bool = True
    format: str = "PDF"


# ---------- Previous Year Question Papers ----------
class PyqPaper(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    subject: str
    semester: int
    year: int
    session: str = "Winter"  # Winter | Summer
    difficulty: str = "moderate"  # easy | moderate | hard
    has_solution: bool = False
    questions: list[str] = []
    downloads: int = 0


# ---------- Syllabus ----------
class SyllabusUnit(BaseModel):
    title: str
    topics: list[str] = []


class SyllabusSubject(BaseModel):
    code: str
    name: str
    credits: int = 4
    units: list[SyllabusUnit] = []
    books: list[str] = []


class SyllabusSemester(BaseModel):
    semester: int
    subjects: list[SyllabusSubject] = []


# ---------- Learning Paths ----------
class LearningModule(BaseModel):
    id: str
    title: str
    lessons: list[str] = []
    minutes: int = 45


class LearningPath(BaseModel):
    slug: str
    title: str
    language: str
    level: str = "Beginner"
    description: str = ""
    color: str = "#6366F1"
    hours: int = 20
    modules: list[LearningModule] = []


# ---------- Lab & Practical Resources ----------
class VivaQA(BaseModel):
    q: str
    a: str


class LabResource(BaseModel):
    id: str = Field(default_factory=_uuid)
    subject: str
    semester: int
    title: str
    kind: str  # manual | practical | viva
    code: str = ""
    output: str = ""
    explanation: str = ""
    questions: list[VivaQA] = []


# ---------- Programming Examples ----------
class CodeExample(BaseModel):
    id: str = Field(default_factory=_uuid)
    title: str
    language: str
    difficulty: str = "beginner"  # beginner | intermediate | advanced
    code: str
    explanation: str = ""
    tags: list[str] = []


# ---------- Class Updates ----------
class ClassUpdate(BaseModel):
    id: str = Field(default_factory=_uuid)
    category: str  # exam | assignment | lecture | event
    title: str
    body: str
    subject: str = ""
    priority: str = "normal"  # high | normal
    due_at: datetime | None = None
    posted_by: str = "Class Coordinator"
    posted_at: datetime = Field(default_factory=_now)
