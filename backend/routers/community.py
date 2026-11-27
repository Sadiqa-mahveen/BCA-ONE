"""BCA Community (discussions, doubts) and the Class Memory System.

Browsing is open to everyone; posting, replying, upvoting and hearts require sign-in.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from clerk_auth import require_user
from lib.db import db
from models.community import CommunityPost, Memory, MemoryIn, PostIn, Reply, ReplyIn

router = APIRouter()


def _now() -> datetime:
    return datetime.now(timezone.utc)


async def _display_name(user_id: str) -> str:
    doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    name = (doc or {}).get("name") or ""
    return name or "BCA Student"


async def _require_post(post_id: str) -> dict:
    post = await db.community_posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


# ---------- Community ----------
@router.get("/community", response_model=list[CommunityPost])
async def list_posts():
    docs = await db.community_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [CommunityPost(**d) for d in docs]


@router.post("/community", response_model=CommunityPost)
async def create_post(body: PostIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    post = CommunityPost(
        author_id=uid,
        author_name=await _display_name(uid),
        **body.model_dump(),
        created_at=_now(),
    )
    await db.community_posts.insert_one(post.model_dump())
    return post


@router.get("/community/{post_id}")
async def get_post(post_id: str):
    post = await _require_post(post_id)
    replies = await db.replies.find({"post_id": post_id}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return {"post": CommunityPost(**post), "replies": [Reply(**r) for r in replies]}


@router.post("/community/{post_id}/replies", response_model=Reply)
async def create_reply(post_id: str, body: ReplyIn, user: dict = Depends(require_user)):
    await _require_post(post_id)
    uid = user["user_id"]
    reply = Reply(
        post_id=post_id,
        author_id=uid,
        author_name=await _display_name(uid),
        body=body.body,
        created_at=_now(),
    )
    await db.replies.insert_one(reply.model_dump())
    await db.community_posts.update_one({"id": post_id}, {"$inc": {"reply_count": 1}})
    return reply


@router.post("/community/{post_id}/upvote")
async def upvote_post(post_id: str, user: dict = Depends(require_user)):
    await _require_post(post_id)
    uid = user["user_id"]
    post = await db.community_posts.find_one({"id": post_id}, {"_id": 0})
    upvoted = uid in post["upvotes"]
    update = {"$pull": {"upvotes": uid}} if upvoted else {"$addToSet": {"upvotes": uid}}
    await db.community_posts.update_one({"id": post_id}, update)
    fresh = await db.community_posts.find_one({"id": post_id}, {"_id": 0, "upvotes": 1})
    return {"upvotes": len(fresh["upvotes"]), "upvoted": not upvoted}


class SolutionIn(BaseModel):
    mark: bool = True


@router.patch("/community/{post_id}/replies/{reply_id}/solution", response_model=Reply)
async def mark_solution(post_id: str, reply_id: str, body: SolutionIn, user: dict = Depends(require_user)):
    post = await _require_post(post_id)
    if post["author_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Only the post author can mark a solution")
    reply = await db.replies.find_one({"id": reply_id, "post_id": post_id}, {"_id": 0})
    if not reply:
        raise HTTPException(status_code=404, detail="Reply not found")
    # one pinned solution per post: clear others, then set (or unset) the chosen one
    await db.replies.update_many({"post_id": post_id, "is_solution": True}, {"$set": {"is_solution": False}})
    await db.replies.update_one({"id": reply_id}, {"$set": {"is_solution": body.mark}})
    await db.community_posts.update_one({"id": post_id}, {"$set": {"solved": body.mark}})
    fresh = await db.replies.find_one({"id": reply_id}, {"_id": 0})
    return Reply(**fresh)


# ---------- Class Memories ----------
@router.get("/memories", response_model=list[Memory])
async def list_memories():
    docs = await db.memories.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [Memory(**d) for d in docs]


@router.post("/memories", response_model=Memory)
async def create_memory(body: MemoryIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    memory = Memory(
        author_id=uid,
        author_name=await _display_name(uid),
        **body.model_dump(),
        created_at=_now(),
    )
    await db.memories.insert_one(memory.model_dump())
    return memory


@router.post("/memories/{memory_id}/heart")
async def heart_memory(memory_id: str, user: dict = Depends(require_user)):
    memory = await db.memories.find_one({"id": memory_id}, {"_id": 0})
    if not memory:
        raise HTTPException(status_code=404, detail="Memory not found")
    uid = user["user_id"]
    hearted = uid in memory["hearts"]
    update = {"$pull": {"hearts": uid}} if hearted else {"$addToSet": {"hearts": uid}}
    await db.memories.update_one({"id": memory_id}, update)
    fresh = await db.memories.find_one({"id": memory_id}, {"_id": 0, "hearts": 1})
    return {"hearts": len(fresh["hearts"]), "hearted": not hearted}
