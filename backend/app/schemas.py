
from pydantic import BaseModel, Field 


class LongreadCreate(BaseModel):
    author_id: int


class LongreadResponse(BaseModel):
    id: int
    title: str | None
    description: str | None
    status: str
    author_id: int

    class Config:
        from_attributes = True


class LongreadUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
class BlockCreate(BaseModel):
    type: str
    content: str
    order: int = Field(ge=1)


class BlockResponse(BaseModel):
    id: int
    type: str
    content: str
    order: int

class TagsUpdate(BaseModel):
    tags: list[str] 

class LongreadDetailResponse(BaseModel):
    id: int
    title: str | None
    description: str | None
    cover_path: str | None
    status: str
    author_id: int
    blocks: list[BlockResponse]
    tags: list[str]