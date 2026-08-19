from fastapi import APIRouter
from .health import router as health_router
from .scanner import router as scanner_router
from .tutor import router as tutor_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["Health"])
api_router.include_router(scanner_router, tags=["Scanner"])
api_router.include_router(tutor_router, tags=["Tutor"])

__all__ = ["api_router"]
