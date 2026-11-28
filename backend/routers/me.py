"""Per-user study data: profile sync, bookmarks, path progress, timetable, deadlines, exam reminders.

Every route here requires a signed-in Clerk user (require_user); queries are always
scoped to the caller's user_id so records never leak across accounts.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pymongo import ReturnDocument

from clerk_auth import require_user
from lib.db import db
from models.userdata import (
    Bookmark,
    BookmarkIn,
    Deadline,
    DeadlineDoneIn,
    DeadlineIn,
    Exam,
    ExamIn,
    PathProgress,
    Profile,
    ProfileSync,
    ProfileUpdate,
    ProgressIn,
    TimetableEntry,
    TimetableIn,
)

router = APIRouter()


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- Profile ----------
@router.post("/me/sync", response_model=Profile)
async def sync_me(body: ProfileSync, user: dict = Depends(require_user)):
    """Idempotent profile upsert — the frontend calls this after sign-in with Clerk's name/email."""
    uid = user["user_id"]
    await db.users.update_one(
        {"user_id": uid},
        {"$set": {"name": body.name or "", "email": body.email or ""},
         "$setOnInsert": {"semester": 1, "created_at": _now()}},
        upsert=True,
    )
    doc = await db.users.find_one({"user_id": uid}, {"_id": 0})
    return Profile(**doc)


@router.get("/me", response_model=Profile)
async def get_me(user: dict = Depends(require_user)):
    doc = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not synced yet")
    return Profile(**doc)


@router.patch("/me", response_model=Profile)
async def update_me(body: ProfileUpdate, user: dict = Depends(require_user)):
    uid = user["user_id"]
    if not 1 <= body.semester <= 6:
        raise HTTPException(status_code=422, detail="Semester must be 1-6")
    doc = await db.users.find_one_and_update(
        {"user_id": uid},
        {"$set": {"semester": body.semester}},
        projection={"_id": 0},
        return_document=ReturnDocument.AFTER,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not synced yet")
    return Profile(**doc)


# ---------- Bookmarks ----------
@router.get("/me/bookmarks", response_model=list[Bookmark])
async def list_bookmarks(user: dict = Depends(require_user)):
    docs = await db.bookmarks.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [Bookmark(**d) for d in docs]


@router.post("/me/bookmarks/toggle")
async def toggle_bookmark(body: BookmarkIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    existing = await db.bookmarks.find_one({"user_id": uid, "item_id": body.item_id})
    if existing:
        await db.bookmarks.delete_one({"id": existing["id"], "user_id": uid})
        return {"bookmarked": False}
    bm = Bookmark(user_id=uid, **body.model_dump())
    await db.bookmarks.insert_one(bm.model_dump())
    return {"bookmarked": True}


# ---------- Learning-path progress ----------
@router.get("/me/progress", response_model=list[PathProgress])
async def list_progress(user: dict = Depends(require_user)):
    docs = await db.path_progress.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(100)
    return [PathProgress(**d) for d in docs]


@router.post("/me/progress/toggle", response_model=PathProgress)
async def toggle_progress(body: ProgressIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    doc = await db.path_progress.find_one({"user_id": uid, "path_slug": body.path_slug}, {"_id": 0})
    completed = set(doc["completed"]) if doc else set()
    if body.module_id in completed:
        completed.discard(body.module_id)
    else:
        completed.add(body.module_id)
    done = sorted(completed)
    await db.path_progress.update_one(
        {"user_id": uid, "path_slug": body.path_slug},
        {"$set": {"completed": done}},
        upsert=True,
    )
    return PathProgress(user_id=uid, path_slug=body.path_slug, completed=done)


# ---------- Timetable ----------
@router.get("/me/timetable", response_model=list[TimetableEntry])
async def list_timetable(user: dict = Depends(require_user)):
    docs = await db.timetable.find({"user_id": user["user_id"]}, {"_id": 0}).sort([("day", 1), ("start", 1)]).to_list(500)
    return [TimetableEntry(**d) for d in docs]


@router.post("/me/timetable", response_model=TimetableEntry)
async def add_timetable_entry(body: TimetableIn, user: dict = Depends(require_user)):
    entry = TimetableEntry(user_id=user["user_id"], **body.model_dump())
    await db.timetable.insert_one(entry.model_dump())
    return entry


@router.delete("/me/timetable/{entry_id}")
async def delete_timetable_entry(entry_id: str, user: dict = Depends(require_user)):
    result = await db.timetable.delete_one({"id": entry_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entry not found")
    return {"deleted": entry_id}


# ---------- Deadlines ----------
@router.get("/me/deadlines", response_model=list[Deadline])
async def list_deadlines(user: dict = Depends(require_user)):
    docs = await db.deadlines.find({"user_id": user["user_id"]}, {"_id": 0}).sort("due", 1).to_list(500)
    return [Deadline(**d) for d in docs]


@router.post("/me/deadlines", response_model=Deadline)
async def add_deadline(body: DeadlineIn, user: dict = Depends(require_user)):
    deadline = Deadline(user_id=user["user_id"], **body.model_dump())
    await db.deadlines.insert_one(deadline.model_dump())
    return deadline


@router.patch("/me/deadlines/{deadline_id}", response_model=Deadline)
async def set_deadline_done(deadline_id: str, body: DeadlineDoneIn, user: dict = Depends(require_user)):
    doc = await db.deadlines.find_one_and_update(
        {"id": deadline_id, "user_id": user["user_id"]},
        {"$set": {"done": body.done}},
        projection={"_id": 0},
        return_document=ReturnDocument.AFTER,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return Deadline(**doc)


@router.delete("/me/deadlines/{deadline_id}")
async def delete_deadline(deadline_id: str, user: dict = Depends(require_user)):
    result = await db.deadlines.delete_one({"id": deadline_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return {"deleted": deadline_id}


# ---------- Exam reminders ----------
@router.get("/me/exams", response_model=list[Exam])
async def list_exams(user: dict = Depends(require_user)):
    docs = await db.exams.find({"user_id": user["user_id"]}, {"_id": 0}).sort("exam_date", 1).to_list(200)
    return [Exam(**d) for d in docs]


@router.post("/me/exams", response_model=Exam)
async def add_exam(body: ExamIn, user: dict = Depends(require_user)):
    exam = Exam(user_id=user["user_id"], **body.model_dump())
    await db.exams.insert_one(exam.model_dump())
    return exam


@router.delete("/me/exams/{exam_id}")
async def delete_exam(exam_id: str, user: dict = Depends(require_user)):
    result = await db.exams.delete_one({"id": exam_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Exam not found")
    return {"deleted": exam_id}
