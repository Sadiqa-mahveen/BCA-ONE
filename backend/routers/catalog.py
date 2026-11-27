"""Public catalog reads: library, PYQ papers, syllabus, learning paths, lab, code, updates."""

from typing import Optional

from fastapi import APIRouter, HTTPException

from lib.db import db
from models.catalog import (
    ClassUpdate,
    CodeExample,
    LabResource,
    LearningPath,
    LibraryItem,
    PyqPaper,
    SyllabusSemester,
)

router = APIRouter(prefix="/catalog")


def _match(
    semester: Optional[int],
    subject: Optional[str],
    kind: Optional[str],
    q: Optional[str],
    fields: list[str],
) -> dict:
    query: dict = {}
    if semester:
        query["semester"] = semester
    if subject and subject != "all":
        query["subject"] = subject
    if kind and kind != "all":
        query["kind"] = kind
    if q and q.strip():
        rx = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [{f: rx} for f in fields]
    return query


# ---------- Digital Library ----------
@router.get("/library", response_model=list[LibraryItem])
async def list_library(
    semester: Optional[int] = None,
    subject: Optional[str] = None,
    kind: Optional[str] = None,
    q: Optional[str] = None,
):
    query = _match(semester, subject, kind, q, ["title", "subject", "author", "description"])
    docs = await db.library_items.find(query, {"_id": 0}).sort([("semester", 1), ("title", 1)]).to_list(500)
    return [LibraryItem(**d) for d in docs]


# ---------- Previous Year Question Papers ----------
@router.get("/pyq", response_model=list[PyqPaper])
async def list_pyq(
    semester: Optional[int] = None,
    subject: Optional[str] = None,
    year: Optional[int] = None,
    q: Optional[str] = None,
):
    query = _match(semester, subject, None, q, ["title", "subject"])
    if year:
        query["year"] = year
    docs = await db.pyq_papers.find(query, {"_id": 0}).sort([("semester", 1), ("year", -1)]).to_list(500)
    return [PyqPaper(**d) for d in docs]


@router.get("/pyq/{paper_id}", response_model=PyqPaper)
async def get_pyq(paper_id: str):
    doc = await db.pyq_papers.find_one({"id": paper_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Paper not found")
    return PyqPaper(**doc)


# ---------- Syllabus ----------
@router.get("/syllabus", response_model=list[SyllabusSemester])
async def list_syllabus():
    docs = await db.syllabus.find({}, {"_id": 0}).sort("semester", 1).to_list(50)
    return [SyllabusSemester(**d) for d in docs]


@router.get("/syllabus/{semester}", response_model=SyllabusSemester)
async def get_syllabus(semester: int):
    doc = await db.syllabus.find_one({"semester": semester}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Semester not found")
    return SyllabusSemester(**doc)


# ---------- Learning Paths ----------
@router.get("/paths", response_model=list[LearningPath])
async def list_paths():
    docs = await db.learning_paths.find({}, {"_id": 0}).sort("title", 1).to_list(50)
    return [LearningPath(**d) for d in docs]


@router.get("/paths/{slug}", response_model=LearningPath)
async def get_path(slug: str):
    doc = await db.learning_paths.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Learning path not found")
    return LearningPath(**doc)


# ---------- Lab & Practical Resources ----------
@router.get("/lab", response_model=list[LabResource])
async def list_lab(subject: Optional[str] = None, kind: Optional[str] = None, q: Optional[str] = None):
    query = _match(None, subject, kind, q, ["title", "subject", "explanation"])
    docs = await db.lab_resources.find(query, {"_id": 0}).sort([("semester", 1), ("title", 1)]).to_list(500)
    return [LabResource(**d) for d in docs]


# ---------- Programming Examples ----------
@router.get("/code", response_model=list[CodeExample])
async def list_code(language: Optional[str] = None, difficulty: Optional[str] = None, q: Optional[str] = None):
    query: dict = {}
    if language and language != "all":
        query["language"] = language
    if difficulty and difficulty != "all":
        query["difficulty"] = difficulty
    if q and q.strip():
        rx = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [{"title": rx}, {"explanation": rx}]
    docs = await db.code_examples.find(query, {"_id": 0}).sort("title", 1).to_list(500)
    return [CodeExample(**d) for d in docs]


# ---------- Class Updates ----------
@router.get("/updates", response_model=list[ClassUpdate])
async def list_updates(category: Optional[str] = None):
    query: dict = {}
    if category and category != "all":
        query["category"] = category
    docs = await db.updates.find(query, {"_id": 0}).sort("posted_at", -1).to_list(200)
    return [ClassUpdate(**d) for d in docs]
