from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .auth import router as auth_router
from .books import router as book_router
from .borrow import router as borrow_router
from .users import router as users_router
from .fines import router as fines_router
from .database import engine
from .models import Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Library Management System API",
    version="1.0.0",
    description="A complete Library Management System with JWT authentication and role-based access control.",
)

# 👇 ADD THIS HERE
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 👇 Then your routers
app.include_router(auth_router)
app.include_router(book_router)
app.include_router(borrow_router)
app.include_router(users_router)
app.include_router(fines_router)


@app.get("/")
def home():
    return {
        "message": "Library Management API is running"
    }