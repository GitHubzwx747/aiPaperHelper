from pydantic import BaseModel
from uuid import UUID
from typing import Optional
from datetime import datetime

class DocumentCreate(BaseModel):
    title: str
    content: Optional[str] = None

class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class DocumentResponse(BaseModel):
    id: UUID
    project_id: UUID
    title: str
    content: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
