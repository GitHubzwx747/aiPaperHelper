from pydantic import BaseModel
from uuid import UUID
from datetime import datetime

class DocumentCreate(BaseModel):
    title: str
    content: str | None = None

class DocumentUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    outline_data: dict | None = None

class DocumentResponse(BaseModel):
    id: UUID
    project_id: UUID
    title: str
    content: str | None
    outline_data: dict | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
