
from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Table,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


# Связь между лонгридами и тегами:
# один лонгрид может иметь несколько тегов,
# один тег может использоваться в нескольких лонгридах.
longread_tags = Table(
    "longread_tags",
    Base.metadata,
    Column("longread_id", ForeignKey("longreads.id"), primary_key=True),
    Column("tag_id", ForeignKey("tags.id"), primary_key=True),
)


class Longread(Base):
    __tablename__ = "longreads"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    cover_path = Column(String(500), nullable=True)
    status = Column(String(20), nullable=False, default="draft")
    author_id = Column(Integer, nullable=False, index=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    blocks = relationship(
        "Block",
        back_populates="longread",
        cascade="all, delete-orphan",
        order_by="Block.position",
    )

    tags = relationship(
        "Tag",
        secondary=longread_tags,
        back_populates="longreads",
    )


class Block(Base):
    __tablename__ = "blocks"

    id = Column(Integer, primary_key=True, index=True)
    longread_id = Column(
        Integer,
        ForeignKey("longreads.id"),
        nullable=False,
    )
    block_type = Column(String(20), nullable=False)
    content = Column(Text, nullable=False, default="")
    position = Column(Integer, nullable=False)

    longread = relationship("Longread", back_populates="blocks")


class Tag(Base):
    __tablename__ = "tags"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False, index=True)

    longreads = relationship(
        "Longread",
        secondary=longread_tags,
        back_populates="tags",
    )
