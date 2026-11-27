"""Pydantic models for per-user study data: profile, bookmarks, progress, timetable, deadlines, exams."""

import uuid
from datetime import datetime, timezone

from pydantic import BaseModel, Field


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


class ProfileSync(BaseModel):
    name: str = ""
    email: str = ""


class ProfileUpdate(BaseModel):
    semester: int


class Profile(BaseModel):
    user_id: str
    name: str = ""
    email: str = ""
    semester: int = 1
    created_at: datetime = Field(default_factory=_now)


# ----- bookmarks (saved library items / papers / code) -----
class BookmarkIn(BaseModel):
    item_id: str
    item_type: str  # library | pyq | code
    title: str
    subtitle: str = ""


class Bookmark(BaseModel):
    id: str = Field(default_factory=_uuid)
    user_id: str
    item_id: str
    item_type: str
    title: str
    subtitle: str = ""
    created_at: datetime = Field(default_factory=_now)


# ----- learning-path progress -----
class ProgressIn(BaseModel):
    path_slug: str
    module_id: str


class PathProgress(BaseModel):
    user_id: str
    path_slug: str
    completed: list[str] = []


# ----- personal timetable -----
class TimetableIn(BaseModel):
    day: str  # Monday..Saturday
    subject: str
    start: str  # "09:00"
    end: str  # "10:00"
    room: str = ""


class TimetableEntry(BaseModel):
    id: str = Field(default_factory=_uuid)
    user_id: str
    day: str
    subject: str
    start: str
    end: str
    room: str = ""


# ----- personal deadlines -----
class DeadlineIn(BaseModel):
    title: str
    subject: str = ""
    due: datetime


class DeadlineDoneIn(BaseModel):
    done: bool


class Deadline(BaseModel):
    id: str = Field(default_factory=_uuid)
    user_id: str
    title: str
    subject: str = ""
    due: datetime
    done: bool = False
    source: str = "personal"  # personal | class


# ----- exam reminders -----
class ExamIn(BaseModel):
    subject: str
    exam_date: str  # ISO date YYYY-MM-DD
    note: str = ""


class Exam(BaseModel):
    id: str = Field(default_factory=_uuid)
    user_id: str
    subject: str
    exam_date: str
    note: str = ""
