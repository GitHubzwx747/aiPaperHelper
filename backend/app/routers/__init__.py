from app.routers.auth import router as auth_router
from app.routers.projects import router as projects_router
from app.routers.documents import router as documents_router
from app.routers.ai import router as ai_router

__all__ = ["auth_router", "projects_router", "documents_router", "ai_router"]
