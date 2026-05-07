from pydantic import BaseModel
from uuid import UUID
from datetime import datetime

class ProjectCreate(BaseModel):
    title: str
    type: str = "毕业论文"
    description: str | None = None

class ProjectUpdate(BaseModel):
    title: str | None = None
    type: str | None = None
    description: str | None = None

class ProjectResponse(BaseModel):
    id: UUID
    title: str
    type: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
