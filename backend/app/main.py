from fastapi import FastAPI
from .auth import router as auth_router
from .books import router as book_router
from .database import engine
from .models import Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Library Management System API",
    version="1.0.0",
    description="A complete Library Management System with JWT authentication and role-based access control.",
)

app.include_router(auth_router)
app.include_router(book_router)


@app.get("/")
def home():
    return {
        "message": "Library Management API is running"
    }