

from typing import List
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Longread, Block, Tag
from app.schemas import LongreadCreate, LongreadResponse, LongreadUpdate, BlockCreate, BlockResponse, TagsUpdate, LongreadDetailResponse  

import uuid
from pathlib import Path

from fastapi import UploadFile, File 

router = APIRouter(tags=["Longreads"]) 
@router.patch(
    "/api/v1/longreads/{longread_id}",
    response_model=LongreadResponse,
)
def update_longread(
    longread_id: int,
    data: LongreadUpdate,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Published longreads cannot be edited",
        )

    update_data = data.model_dump(exclude_unset=True)

    if "title" in update_data:
        title = update_data["title"]

        if title is not None and not 2 <= len(title) <= 100:
            raise HTTPException(
                status_code=400,
                detail="Название должно содержать от 2 до 100 символов",
            )

    for field, value in update_data.items():
        setattr(longread, field, value)

    db.commit()
    db.refresh(longread)

    return longread


router = APIRouter(
    tags=["Longreads"],
)


@router.post(
    "/api/v1/longreads",
    response_model=LongreadResponse,
)
def create_longread(data: LongreadCreate, db: Session = Depends(get_db)):
    new_longread = Longread(
        author_id=data.author_id,
        status="draft",
    )

    db.add(new_longread)
    db.commit()
    db.refresh(new_longread)

    return new_longread




@router.get(
    "/api/v1/me/longreads",
    response_model=list[LongreadResponse],
)
def get_my_longreads(
    status: str = "draft",
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    if status not in ["draft", "published"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid status",
        )

    longreads = db.query(Longread).filter(
        Longread.author_id == x_user_id,
        Longread.status == status,
    ).all()

    return longreads


@router.get(
    "/api/v1/longreads/{longread_id}",
    response_model=LongreadDetailResponse,
)
def get_longread(
    longread_id: int,
    x_user_id: int | None = Header(
        default=None,
        alias="X-User-Id",
    ),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status == "draft":
        if x_user_id != longread.author_id:
            raise HTTPException(
                status_code=404,
                detail="Longread not found",
            )

    return {
    "id": longread.id,
    "title": longread.title,
    "description": longread.description,
    "cover_path": longread.cover_path,
    "status": longread.status,
    "author_id": longread.author_id,
    "blocks": [
        {
            "id": block.id,
            "type": block.block_type,
            "content": block.content,
            "order": block.position,
        }
        for block in sorted(longread.blocks, key=lambda b: b.position)
    ],
    "tags": [tag.name for tag in longread.tags],
}

@router.patch(
    "/api/v1/longreads/{longread_id}",
    response_model=LongreadResponse,
)
def update_longread(
    longread_id: int,
    data: LongreadUpdate,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Published longreads cannot be edited",
        )

    update_data = data.model_dump(exclude_unset=True)

    if "title" in update_data:
        title = update_data["title"]

        if title is not None and not 2 <= len(title) <= 100:
            raise HTTPException(
                status_code=400,
                detail="Название должно содержать от 2 до 100 символов",
            )

    for field, value in update_data.items():
        setattr(longread, field, value)

    db.commit()
    db.refresh(longread)

    return longread

@router.post(
    "/api/v1/longreads/{longread_id}/blocks",
    response_model=BlockResponse,
)
def create_block(
    longread_id: int,
    data: BlockCreate,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Published longreads cannot be edited",
        )

    if data.type not in ["text", "important"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid block type",
        )

    # Получаем все существующие блоки
    existing_blocks = db.query(Block).filter(
        Block.longread_id == longread_id
    ).order_by(
        Block.position.asc(),
        Block.id.asc(),
    ).all()

    # Проверяем допустимую позицию
    if data.order > len(existing_blocks) + 1:
        raise HTTPException(
            status_code=400,
            detail="Invalid block order",
        )

    # Исправляем старые повторяющиеся позиции
    for index, existing_block in enumerate(existing_blocks, start=1):
        existing_block.position = index

    db.flush()

    # Сдвигаем блоки вниз, начиная с последнего
    for existing_block in reversed(existing_blocks):
        if existing_block.position >= data.order:
            existing_block.position += 1

    # Создаём новый блок
    block = Block(
        longread_id=longread_id,
        block_type=data.type,
        content=data.content,
        position=data.order,
    )

    db.add(block)
    db.commit()
    db.refresh(block)

    return {
        "id": block.id,
        "type": block.block_type,
        "content": block.content,
        "order": block.position,
    }
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 5 * 1024 * 1024

@router.post("/api/v1/longreads/{longread_id}/cover")
def upload_cover(
    longread_id: int,
    file: UploadFile = File(...),
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Published longreads cannot be edited",
        )

    allowed_types = ["image/jpeg", "image/png"]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Разрешены только JPG и PNG",
        )

    content = file.file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Размер изображения не должен превышать 5 МБ",
        )

    extension = ".jpg" if file.content_type == "image/jpeg" else ".png"
    filename = f"{uuid.uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename

    with open(file_path, "wb") as image_file:
        image_file.write(content)

    old_cover = longread.cover_path
    longread.cover_path = str(file_path)

    try:
        db.commit()
    except Exception:
        db.rollback()
        file_path.unlink(missing_ok=True)
        raise

    if old_cover:
        old_path = Path(old_cover)
        old_path.unlink(missing_ok=True)

    return {
        "message": "Обложка успешно загружена",
        "cover_path": longread.cover_path,
    }
@router.put("/api/v1/longreads/{longread_id}/tags")
def update_tags(
    longread_id: int,
    data: TagsUpdate,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Published longreads cannot be edited",
        )

    clean_tags = list(dict.fromkeys(
        tag.strip().lower()
        for tag in data.tags
        if tag.strip()
    ))

    if any(len(tag) > 50 for tag in clean_tags):
        raise HTTPException(
            status_code=400,
            detail="Тег не должен превышать 50 символов",
        )

    if len(clean_tags) > 10:
        raise HTTPException(
            status_code=400,
            detail="Можно добавить не более 10 тегов",
        )

    saved_tags = []

    for tag_name in clean_tags:
        tag = db.query(Tag).filter(
            Tag.name == tag_name
        ).first()

        if tag is None:
            tag = Tag(name=tag_name)
            db.add(tag)
            db.flush()

        saved_tags.append(tag)

    longread.tags = saved_tags

    db.commit()
    db.refresh(longread)

    return {
        "message": "Теги успешно сохранены",
        "tags": [tag.name for tag in longread.tags],
    } 
@router.patch(
    "/api/v1/longreads/{longread_id}/publish",
    response_model=LongreadResponse,
)
def publish_longread(
    longread_id: int,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    # Проверяем, существует ли лонгрид и принадлежит ли он автору
    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    # Нельзя повторно публиковать или редактировать опубликованный материал
    if longread.status != "draft":
        raise HTTPException(
            status_code=400,
            detail="Longread is already published",
        )

    # Проверяем название
    if not longread.title or not 2 <= len(longread.title.strip()) <= 100:
        raise HTTPException(
            status_code=400,
            detail="Название должно содержать от 2 до 100 символов",
        )

    # Проверяем описание
    if not longread.description or not longread.description.strip():
        raise HTTPException(
            status_code=400,
            detail="Описание обязательно для публикации",
        )

    # Проверяем обложку
    if not longread.cover_path:
        raise HTTPException(
            status_code=400,
            detail="Добавьте обложку перед публикацией",
        )

    # Проверяем наличие хотя бы одного блока
    if not longread.blocks:
        raise HTTPException(
            status_code=400,
            detail="Добавьте хотя бы один блок перед публикацией",
        )

    # Все проверки пройдены — публикуем
    longread.status = "published"

    db.commit()
    db.refresh(longread)

    return longread


@router.delete("/api/v1/longreads/{longread_id}")
def delete_longread(
    longread_id: int,
    x_user_id: int = Header(..., alias="X-User-Id"),
    db: Session = Depends(get_db),
):
    longread = db.query(Longread).filter(
        Longread.id == longread_id
    ).first()

    if longread is None or longread.author_id != x_user_id:
        raise HTTPException(
            status_code=404,
            detail="Longread not found",
        )

    cover_path = longread.cover_path

    # Удаляем лонгрид и связанные с ним блоки
    db.delete(longread)
    db.commit()

    # Удаляем файл обложки, если он больше нигде не используется
    if cover_path:
        another_longread = db.query(Longread).filter(
            Longread.cover_path == cover_path
        ).first()

        if another_longread is None:
            uploads_dir = Path(__file__).resolve().parents[2] / "uploads"
            cover_file = uploads_dir / Path(cover_path).name

            if cover_file.is_file():
                cover_file.unlink()

    return {"message": "Longread deleted successfully"}
