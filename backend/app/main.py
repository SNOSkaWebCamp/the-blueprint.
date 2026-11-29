from app.routers.longreads import router as longreads_router

from fastapi import FastAPI

from app.database import Base, engine
from app import models


app = FastAPI(
    title="Campus API",
    description="Backend платформы студенческих гайдов Кампус",
    version="1.0.0",
)

app.include_router(longreads_router) 

@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health_check():
    return {"status": "ok"}
