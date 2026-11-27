"""Pydantic models for the BCA Community and the Class Memory System."""

import uuid
from datetime import datetime, timezone

from pydantic import BaseModel, Field


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


class CommunityPost(BaseModel):
    id: str = Field(default_factory=_uuid)
    author_id: str = ""
    author_name: str = "Student"
    title: str
    body: str
    subject: str = "General"
    kind: str = "doubt"  # doubt | discussion
    upvotes: list[str] = []  # user ids who upvoted
    solved: bool = False
    reply_count: int = 0
    created_at: datetime = Field(default_factory=_now)


class Reply(BaseModel):
    id: str = Field(default_factory=_uuid)
    post_id: str
    author_id: str = ""
    author_name: str = "Student"
    body: str
    is_solution: bool = False
    created_at: datetime = Field(default_factory=_now)


class Memory(BaseModel):
    id: str = Field(default_factory=_uuid)
    author_id: str = ""
    author_name: str = "Student"
    title: str
    caption: str = ""
    image_url: str
    tags: list[str] = []
    hearts: list[str] = []  # user ids who hearted
    created_at: datetime = Field(default_factory=_now)


# ----- request bodies -----
class PostIn(BaseModel):
    title: str
    body: str
    subject: str = "General"
    kind: str = "doubt"  # doubt | discussion


class ReplyIn(BaseModel):
    body: str


class MemoryIn(BaseModel):
    title: str
    caption: str = ""
    image_url: str
    tags: list[str] = []
