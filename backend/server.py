# MongoDB connection
from lib.db import client, db, ensure_indexes

# Feature routers — every route hangs off api_router under /api
from routers.catalog import router as catalog_router
from routers.community import router as community_router
from routers.me import router as me_router

try:  # launched as `backend.server` (the default)
    from backend.clerk_auth import clerk_router, require_user
except ModuleNotFoundError:  # launched from inside backend/ as `server`
    from clerk_auth import clerk_router, require_user
