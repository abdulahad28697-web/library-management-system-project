from fastapi import FastAPI
from .books import router as book_router

app = FastAPI(
    title="Library Management System API",
    version="1.0.0"
)

app.include_router(book_router)


@app.get("/")
def home():
    return {
        "message": "Library Management API is running"
    }