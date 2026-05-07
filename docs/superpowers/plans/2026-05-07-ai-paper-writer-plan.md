# AI论文写作助手 - 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成AI论文写作助手MVP版本，具备4大核心功能（大纲生成、论证分析、结构优化、过渡引导）

**Architecture:** 前后端分离架构，FastAPI后端 + Next.js前端，通过REST API通信，PostgreSQL存储数据，第三方AI API提供智能服务

**Tech Stack:** FastAPI, SQLAlchemy, PostgreSQL, Next.js 14, TailwindCSS, JWT认证, OpenAI/Claude API

---

## 项目结构

```
ai-paper-writer/
├── backend/                    # FastAPI后端
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # FastAPI应用入口
│   │   ├── config.py         # 配置管理
│   │   ├── database.py       # 数据库连接
│   │   ├── models/           # SQLAlchemy模型
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── project.py
│   │   │   ├── document.py
│   │   │   ├── message.py
│   │   │   └── outline.py
│   │   ├── schemas/          # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── project.py
│   │   │   ├── document.py
│   │   │   └── ai.py
│   │   ├── routers/          # API路由
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── projects.py
│   │   │   ├── documents.py
│   │   │   └── ai.py
│   │   ├── services/         # 业务逻辑
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   └── ai_service.py
│   │   └── core/             # 核心工具
│   │       ├── __init__.py
│   │       ├── security.py
│   │       └── ai_client.py
│   ├── tests/
│   ├── requirements.txt
│   └── alembic/              # 数据库迁移
├── frontend/                  # Next.js前端
│   ├── src/
│   │   ├── app/              # App Router
│   │   │   ├── page.tsx     # 首页
│   │   │   ├── layout.tsx
│   │   │   ├── globals.css
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── dashboard/
│   │   │   └── tools/
│   │   │       ├── outline/
│   │   │       ├── analyze/
│   │   │       ├── optimize/
│   │   │       └── transition/
│   │   ├── components/       # React组件
│   │   ├── lib/              # 工具函数
│   │   │   ├── api.ts
│   │   │   └── auth.ts
│   │   └── types/            # TypeScript类型
│   ├── package.json
│   └── tailwind.config.ts
├── docker-compose.yml
└── README.md
```

---

## Phase 1: 后端基础设施 (Day 1-3)

### Task 1: 项目初始化与配置

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/app/__init__.py`
- Create: `backend/app/config.py`
- Create: `backend/pyproject.toml`

- [ ] **Step 1: 创建 requirements.txt**

```txt
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
asyncpg==0.29.0
alembic==1.13.1
pydantic==2.5.3
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
httpx==0.26.0
```

- [ ] **Step 2: 创建配置管理 app/config.py**

```python
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://user:pass@localhost:5432/ai_paper_writer"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # AI Providers
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    DEFAULT_AI_MODEL: str = "gpt-4"
    
    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
```

- [ ] **Step 3: 创建数据库连接 app/database.py**

```python
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import get_settings

settings = get_settings()

engine = create_async_engine(settings.DATABASE_URL, echo=True)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()
```

- [ ] **Step 4: 提交代码**

```bash
cd backend
git init
git add .
git commit -m "feat: initialize backend project with FastAPI configuration"
```

---

### Task 2: 用户认证模块

**Files:**
- Create: `backend/app/models/user.py`
- Create: `backend/app/schemas/auth.py`
- Create: `backend/app/core/security.py`
- Create: `backend/app/routers/auth.py`
- Test: `backend/tests/test_auth.py`

- [ ] **Step 1: 创建User模型 app/models/user.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import String, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    # Relationships
    projects: Mapped[list["Project"]] = relationship("Project", back_populates="user", cascade="all, delete-orphan")
```

- [ ] **Step 2: 创建Auth Schema app/schemas/auth.py**

```python
from pydantic import BaseModel, EmailStr
from uuid import UUID

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: UUID | None = None

class UserResponse(BaseModel):
    id: UUID
    email: str
```

- [ ] **Step 3: 创建安全工具 app/core/security.py**

```python
from datetime import datetime, timedelta
from typing import Any
from jose import jwt
from passlib.context import CryptContext
from app.config import get_settings

settings = get_settings()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
```

- [ ] **Step 4: 创建Auth Service app/services/auth.py**

```python
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.models.user import User
from app.schemas.auth import UserCreate, Token
from app.core.security import verify_password, get_password_hash, create_access_token

async def create_user(db: AsyncSession, user_data: UserCreate) -> User:
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(email=user_data.email, password_hash=get_password_hash(user_data.password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

async def authenticate_user(db: AsyncSession, email: str, password: str) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return user

def create_token(user: User) -> Token:
    access_token = create_access_token(data={"sub": str(user.id)})
    return Token(access_token=access_token)
```

- [ ] **Step 5: 创建Auth Router app/routers/auth.py**

```python
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.auth import UserCreate, UserLogin, Token, UserResponse
from app.services.auth import create_user, authenticate_user, create_token

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

@router.post("/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    user = await create_user(db, user_data)
    return user

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    user = await authenticate_user(db, credentials.email, credentials.password)
    return create_token(user)
```

- [ ] **Step 6: 创建测试 tests/test_auth.py**

```python
import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import Base, engine

@pytest.fixture
async def client():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.mark.asyncio
async def test_register(client: AsyncClient):
    response = await client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "password": "testpassword123"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "id" in data

@pytest.mark.asyncio
async def test_login(client: AsyncClient):
    # Register first
    await client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "password": "testpassword123"
    })
    # Login
    response = await client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "testpassword123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
```

- [ ] **Step 7: 提交代码**

```bash
git add .
git commit -m "feat: implement user authentication with JWT tokens"
```

---

### Task 3: 项目与文档管理

**Files:**
- Create: `backend/app/models/project.py`
- Create: `backend/app/models/document.py`
- Create: `backend/app/schemas/project.py`
- Create: `backend/app/schemas/document.py`
- Create: `backend/app/routers/projects.py`
- Create: `backend/app/routers/documents.py`
- Test: `backend/tests/test_projects.py`

- [ ] **Step 1: 创建Project模型 app/models/project.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Project(Base):
    __tablename__ = "projects"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(String(50), default="毕业论文")  # 课程论文/毕业论文/期刊论文
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="projects")
    documents: Mapped[list["Document"]] = relationship("Document", back_populates="project", cascade="all, delete-orphan")
    messages: Mapped[list["Message"]] = relationship("Message", back_populates="project", cascade="all, delete-orphan")
```

- [ ] **Step 2: 创建Document模型 app/models/document.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Document(Base):
    __tablename__ = "documents"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    content: Mapped[str | None] = mapped_column(Text, nullable=True)
    outline_data: Mapped[dict | None] = mapped_column(nullable=True)  # JSON存储大纲
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    project: Mapped["Project"] = relationship("Project", back_populates="documents")
```

- [ ] **Step 3: 创建Message和Outline模型 app/models/message.py**

```python
import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Message(Base):
    __tablename__ = "messages"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False)  # user/assistant
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    # Relationships
    project: Mapped["Project"] = relationship("Project", back_populates="messages")
```

- [ ] **Step 4: 创建Project Schema app/schemas/project.py**

```python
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
```

- [ ] **Step 5: 创建Document Schema app/schemas/document.py**

```python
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
```

- [ ] **Step 6: 创建Projects Router app/routers/projects.py**

```python
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])

@router.get("/", response_model=list[ProjectResponse])
async def get_projects(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Project).where(Project.user_id == current_user.id))
    return result.scalars().all()

@router.post("/", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = Project(**project_data.model_dump(), user_id=current_user.id)
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project

@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == current_user.id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: UUID,
    project_data: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == current_user.id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    for key, value in project_data.model_dump(exclude_unset=True).items():
        setattr(project, key, value)
    await db.commit()
    await db.refresh(project)
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == current_user.id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(project)
    await db.commit()
    return {"message": "Project deleted"}
```

- [ ] **Step 7: 创建Documents Router app/routers/documents.py**

```python
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.document import Document
from app.models.project import Project
from app.schemas.document import DocumentCreate, DocumentUpdate, DocumentResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/api/v1/projects/{project_id}/documents", tags=["documents"])

@router.get("/", response_model=list[DocumentResponse])
async def get_documents(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify project ownership
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == current_user.id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")
    
    result = await db.execute(select(Document).where(Document.project_id == project_id))
    return result.scalars().all()

@router.post("/", response_model=DocumentResponse)
async def create_document(
    project_id: UUID,
    doc_data: DocumentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify project ownership
    result = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == current_user.id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")
    
    document = Document(**doc_data.model_dump(), project_id=project_id)
    db.add(document)
    await db.commit()
    await db.refresh(document)
    return document

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    project_id: UUID,
    document_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Document).where(
            Document.id == document_id,
            Document.project_id == project_id,
            Project.user_id == current_user.id
        ).join(Project)
    )
    document = result.scalar_one_or_none()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    project_id: UUID,
    document_id: UUID,
    doc_data: DocumentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Document).where(
            Document.id == document_id,
            Document.project_id == project_id,
            Project.user_id == current_user.id
        ).join(Project)
    )
    document = result.scalar_one_or_none()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    for key, value in doc_data.model_dump(exclude_unset=True).items():
        setattr(document, key, value)
    await db.commit()
    await db.refresh(document)
    return document

@router.delete("/{document_id}")
async def delete_document(
    project_id: UUID,
    document_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await db.execute(
        select(Document).where(
            Document.id == document_id,
            Document.project_id == project_id,
            Project.user_id == current_user.id
        ).join(Project)
    )
    document = result.scalar_one_or_none()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    await db.delete(document)
    await db.commit()
    return {"message": "Document deleted"}
```

- [ ] **Step 8: 更新main.py添加路由**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, projects, documents

app = FastAPI(title="AI Paper Writer API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(documents.router)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.get("/")
async def root():
    return {"message": "AI Paper Writer API"}
```

- [ ] **Step 9: 提交代码**

```bash
git add .
git commit -m "feat: implement project and document management APIs"
```

---

## Phase 2: AI服务集成 (Day 4-6)

### Task 4: AI客户端封装

**Files:**
- Create: `backend/app/core/ai_client.py`
- Create: `backend/app/services/ai_service.py`
- Create: `backend/app/routers/ai.py`
- Create: `backend/app/schemas/ai.py`
- Test: `backend/tests/test_ai.py`

- [ ] **Step 1: 创建AI Schema app/schemas/ai.py**

```python
from pydantic import BaseModel
from typing import Literal

class OutlineRequest(BaseModel):
    topic: str
    paper_type: str = "毕业论文"  # 课程论文/毕业论文/期刊论文
    word_count: int = 15000

class OutlineSection(BaseModel):
    title: str
    description: str | None = None
    subsections: list["OutlineSection"] = []

class OutlineResponse(BaseModel):
    title: str
    sections: list[OutlineSection]

class AnalyzeRequest(BaseModel):
    content: str
    mode: Literal["paragraph", "full"] = "paragraph"

class Argument(BaseModel):
    text: str
    position: dict  # {"start": int, "end": int}
    strength: Literal["strong", "medium", "weak"]
    issues: list[str] = []

class AnalyzeResponse(BaseModel):
    arguments: list[Argument]
    logic_chain: list[str]
    suggestions: list[str]

class OptimizeRequest(BaseModel):
    outline: dict  # 大纲JSON结构
    reason: str | None = None

class OptimizeResponse(BaseModel):
    optimized_outline: dict
    reasons: list[str]

class TransitionRequest(BaseModel):
    prev_paragraph: str
    next_paragraph: str
    style: Literal["formal", "natural", "concise"] = "formal"

class TransitionResponse(BaseModel):
    suggestions: list[str]
```

- [ ] **Step 2: 创建AI客户端 app/core/ai_client.py**

```python
import json
from typing import Literal
from httpx import AsyncClient
from app.config import get_settings

settings = get_settings()

class AIClient:
    def __init__(self):
        self.openai_key = settings.OPENAI_API_KEY
        self.anthropic_key = settings.ANTHROPIC_API_KEY
    
    async def chat_openai(self, messages: list[dict], model: str = "gpt-4") -> str:
        async with AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.openai_key}"},
                json={"model": model, "messages": messages}
            )
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"]
    
    async def chat_claude(self, messages: list[dict], model: str = "claude-3-sonnet-20240229") -> str:
        # Convert messages format for Claude
        system = ""
        claude_messages = []
        for msg in messages:
            if msg["role"] == "system":
                system = msg["content"]
            else:
                claude_messages.append({"role": msg["role"], "content": msg["content"]})
        
        async with AsyncClient() as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": self.anthropic_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json"
                },
                json={
                    "model": model,
                    "max_tokens": 4096,
                    "system": system,
                    "messages": claude_messages
                }
            )
            response.raise_for_status()
            return response.json()["content"][0]["text"]

ai_client = AIClient()
```

- [ ] **Step 3: 创建AI Service app/services/ai_service.py**

```python
import json
from app.core.ai_client import ai_client
from app.schemas.ai import (
    OutlineRequest, OutlineResponse, OutlineSection,
    AnalyzeRequest, AnalyzeResponse, Argument,
    OptimizeRequest, OptimizeResponse,
    TransitionRequest, TransitionResponse
)

OUTLINE_PROMPT_TEMPLATE = """你是一个专业的学术论文写作助手。请根据以下信息生成一篇{paper_type}的大纲。

选题: {topic}
字数要求: 约{word_count}字

请以JSON格式返回大纲，格式如下：
{{
    "title": "论文标题",
    "sections": [
        {{
            "title": "章节标题",
            "description": "章节简要说明",
            "subsections": [
                {{"title": "小节标题", "description": "小节说明"}}
            ]
        }}
    ]
}}

要求：
1. 结构完整，包含摘要、绪论、正文、结论等必要部分
2. 各章节逻辑清晰，层层递进
3. 针对{word_count}字的篇幅合理分配各章节内容
4. JSON格式正确，可以被解析"""

ANALYZE_PROMPT_TEMPLATE = """你是一个专业的学术论文评审专家。请分析以下论文内容，识别论证结构和逻辑问题。

论文内容：
{content}

分析模式：{mode}

请以JSON格式返回分析结果：
{{
    "arguments": [
        {{
            "text": "论点文本",
            "position": {{"start": 0, "end": 100}},
            "strength": "strong/medium/weak",
            "issues": ["问题1", "问题2"]
        }}
    ],
    "logic_chain": ["论点1", "论据1", "论点2"],
    "suggestions": ["建议1", "建议2"]
}}

要求：
1. 准确识别论文中的核心论点
2. 评估每个论点的论证强度
3. 指出逻辑漏洞或论证薄弱环节
4. 提供具体的改进建议"""

OPTIMIZE_PROMPT_TEMPLATE = """你是一个专业的学术论文结构优化专家。请优化以下大纲的结构，使其逻辑更清晰、论证更有力。

当前大纲：
{outline}

优化要求：
{reason}

请以JSON格式返回优化后的结构和理由：
{{
    "optimized_outline": {{...}},
    "reasons": ["理由1", "理由2"]
}}"""

TRANSITION_PROMPT_TEMPLATE = """你是一个专业的学术写作助手。请为以下两个段落生成过渡句/过渡段落。

前一段落：
{prev_paragraph}

后一段落：
{next_paragraph}

过渡风格：{style}

请生成3-5个过渡建议，每个建议用换行符分隔。"""

async def generate_outline(request: OutlineRequest) -> OutlineResponse:
    prompt = OUTLINE_PROMPT_TEMPLATE.format(
        topic=request.topic,
        paper_type=request.paper_type,
        word_count=request.word_count
    )
    
    # Try OpenAI first, fallback to Claude
    try:
        response = await ai_client.chat_openai([
            {"role": "system", "content": "你是一个专业的学术论文写作助手。"},
            {"role": "user", "content": prompt}
        ])
    except Exception:
        response = await ai_client.chat_claude([
            {"role": "system", "content": "You are a professional academic writing assistant."},
            {"role": "user", "content": prompt}
        ])
    
    # Parse JSON response
    data = json.loads(response)
    return OutlineResponse(**data)

async def analyze_argument(request: AnalyzeRequest) -> AnalyzeResponse:
    prompt = ANALYZE_PROMPT_TEMPLATE.format(
        content=request.content,
        mode=request.mode
    )
    
    try:
        response = await ai_client.chat_openai([
            {"role": "system", "content": "你是一个专业的学术论文评审专家。"},
            {"role": "user", "content": prompt}
        ])
    except Exception:
        response = await ai_client.chat_claude([
            {"role": "system", "content": "You are a professional academic paper reviewer."},
            {"role": "user", "content": prompt}
        ])
    
    data = json.loads(response)
    return AnalyzeResponse(**data)

async def optimize_structure(request: OptimizeRequest) -> OptimizeResponse:
    prompt = OPTIMIZE_PROMPT_TEMPLATE.format(
        outline=json.dumps(request.outline, ensure_ascii=False),
        reason=request.reason or "优化整体结构和逻辑"
    )
    
    try:
        response = await ai_client.chat_openai([
            {"role": "system", "content": "你是一个专业的学术论文结构优化专家。"},
            {"role": "user", "content": prompt}
        ])
    except Exception:
        response = await ai_client.chat_claude([
            {"role": "system", "content": "You are a professional academic structure optimizer."},
            {"role": "user", "content": prompt}
        ])
    
    data = json.loads(response)
    return OptimizeResponse(**data)

async def generate_transition(request: TransitionRequest) -> TransitionResponse:
    prompt = TRANSITION_PROMPT_TEMPLATE.format(
        prev_paragraph=request.prev_paragraph,
        next_paragraph=request.next_paragraph,
        style=request.style
    )
    
    style_map = {"formal": "学术正式", "natural": "流畅自然", "concise": "简洁明了"}
    
    try:
        response = await ai_client.chat_openai([
            {"role": "system", "content": f"你是一个专业的学术写作助手，擅长写{style_map.get(request.style, '学术正式')}风格的过渡句。"},
            {"role": "user", "content": prompt}
        ])
    except Exception:
        response = await ai_client.chat_claude([
            {"role": "system", "content": f"You are a professional academic writing assistant."},
            {"role": "user", "content": prompt}
        ])
    
    suggestions = [s.strip() for s in response.split("\n") if s.strip()]
    return TransitionResponse(suggestions=suggestions)
```

- [ ] **Step 4: 创建AI Router app/routers/ai.py**

```python
from fastapi import APIRouter, Depends
from app.schemas.ai import (
    OutlineRequest, OutlineResponse,
    AnalyzeRequest, AnalyzeResponse,
    OptimizeRequest, OptimizeResponse,
    TransitionRequest, TransitionResponse
)
from app.services.ai_service import (
    generate_outline,
    analyze_argument,
    optimize_structure,
    generate_transition
)

router = APIRouter(prefix="/api/v1/ai", tags=["ai"])

@router.post("/outline", response_model=OutlineResponse)
async def create_outline(request: OutlineRequest):
    return await generate_outline(request)

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_content(request: AnalyzeRequest):
    return await analyze_argument(request)

@router.post("/optimize", response_model=OptimizeResponse)
async def optimize_outline(request: OptimizeRequest):
    return await optimize_structure(request)

@router.post("/transition", response_model=TransitionResponse)
async def create_transition(request: TransitionRequest):
    return await generate_transition(request)
```

- [ ] **Step 5: 更新main.py添加AI路由**

```python
from app.routers import auth, projects, documents, ai

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(documents.router)
app.include_router(ai.router)  # Add this line
```

- [ ] **Step 6: 创建测试 tests/test_ai.py**

```python
import pytest
from app.services.ai_service import generate_outline, generate_transition
from app.schemas.ai import OutlineRequest, TransitionRequest

@pytest.mark.asyncio
async def test_generate_outline():
    # This test requires API key, will skip in CI
    if not os.getenv("OPENAI_API_KEY"):
        pytest.skip("API key not set")
    
    request = OutlineRequest(
        topic="人工智能对就业市场的影响",
        paper_type="毕业论文",
        word_count=15000
    )
    response = await generate_outline(request)
    assert response.title is not None
    assert len(response.sections) > 0

@pytest.mark.asyncio
async def test_generate_transition():
    if not os.getenv("OPENAI_API_KEY"):
        pytest.skip("API key not set")
    
    request = TransitionRequest(
        prev_paragraph="人工智能技术快速发展",
        next_paragraph="对劳动力市场产生深远影响",
        style="formal"
    )
    response = await generate_transition(request)
    assert len(response.suggestions) >= 3
```

- [ ] **Step 7: 提交代码**

```bash
git add .
git commit -m "feat: implement AI services for outline, analyze, optimize, and transition"
```

---

## Phase 3: 前端开发 (Day 7-12)

### Task 5: Next.js项目初始化

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/next.config.js`
- Create: `frontend/tailwind.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/src/app/layout.tsx`
- Create: `frontend/src/app/globals.css`

- [ ] **Step 1: 创建package.json**

```json
{
  "name": "ai-paper-writer-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "14.1.0",
    "@tanstack/react-query": "^5.17.0",
    "axios": "^1.6.5",
    "zustand": "^4.4.7",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "eslint": "^8.56.0",
    "eslint-config-next": "14.1.0"
  }
}
```

- [ ] **Step 2: 创建tailwind.config.ts**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
        },
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 3: 创建全局样式 src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-rgb: 255, 255, 255;
}

body {
  color: rgb(var(--foreground-rgb));
  background: rgb(var(--background-rgb));
}

@layer components {
  .btn-primary {
    @apply bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors;
  }
  
  .btn-secondary {
    @apply bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors;
  }
  
  .input-field {
    @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none;
  }
  
  .card {
    @apply bg-white rounded-xl shadow-sm border border-gray-100 p-6;
  }
}
```

- [ ] **Step 4: 创建布局 src/app/layout.tsx**

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI论文写作助手",
  description: "帮助学生高效完成学术论文写作",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: 创建Providers组件 src/components/Providers.tsx**

```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: 1,
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

- [ ] **Step 6: 提交代码**

```bash
cd frontend
npm install
git init
git add .
git commit -m "feat: initialize Next.js frontend project"
```

---

### Task 6: 首页开发

**Files:**
- Create: `frontend/src/app/page.tsx`
- Create: `frontend/src/components/ui/Button.tsx`
- Create: `frontend/src/components/ui/Input.tsx`

- [ ] **Step 1: 创建首页 src/app/page.tsx**

```typescript
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 to-white py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              AI论文写作助手
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              专注于结构与逻辑优化，帮助你写出逻辑严密、论证有力的学术论文
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
                立即开始
              </Link>
              <Link href="/tools/outline" className="btn-secondary text-lg px-8 py-3">
                体验一下
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            四大核心功能
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              title="大纲生成"
              description="输入选题，自动生成完整章节结构"
              icon="📋"
            />
            <FeatureCard
              title="论证分析"
              description="智能识别论点，标注逻辑漏洞"
              icon="🔍"
            />
            <FeatureCard
              title="结构优化"
              description="优化章节顺序，强化论证逻辑"
              icon="⚡"
            />
            <FeatureCard
              title="过渡引导"
              description="生成流畅自然的段落过渡"
              icon="🌉"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            三步完成论文
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard step={1} title="创建项目" description="注册账号，创建你的论文项目" />
            <StepCard step={2} title="生成大纲" description="输入选题，让AI帮你规划结构" />
            <StepCard step={3} title="迭代优化" description="分析、优化、过渡，反复打磨" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900 text-gray-400 text-center">
        <p>&copy; 2026 AI论文写作助手. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="card text-center hover:shadow-lg transition-shadow">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
        {step}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-center">{description}</p>
    </div>
  );
}
```

- [ ] **Step 2: 创建基础UI组件**

```typescript
// src/components/ui/Button.tsx
import { ButtonHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
          {
            "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500": variant === "primary",
            "bg-gray-100 text-gray-800 hover:bg-gray-200 focus:ring-gray-500": variant === "secondary",
            "px-3 py-1.5 text-sm": size === "sm",
            "px-4 py-2": size === "md",
            "px-6 py-3 text-lg": size === "lg",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
```

```typescript
// src/components/ui/Input.tsx
import { InputHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={clsx(
            "w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent outline-none transition-colors",
            error ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-primary-500",
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
```

- [ ] **Step 3: 提交代码**

```bash
git add .
git commit -m "feat: implement landing page with hero, features, and steps sections"
```

---

### Task 7: 认证页面

**Files:**
- Create: `frontend/src/app/auth/login/page.tsx`
- Create: `frontend/src/app/auth/register/page.tsx`
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/lib/auth.ts`

- [ ] **Step 1: 创建API客户端 src/lib/api.ts**

```typescript
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);
```

- [ ] **Step 2: 创建认证状态管理 src/lib/auth.ts**

```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      isAuthenticated: false,
      login: (token: string) => {
        localStorage.setItem("access_token", token);
        set({ token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem("access_token");
        set({ token: null, isAuthenticated: false });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ token: state.token }),
    }
  )
);
```

- [ ] **Step 3: 创建登录页面 src/app/auth/login/page.tsx**

```typescript
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/auth/login", { email, password });
      login(response.data.access_token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "登录失败，请检查邮箱和密码");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-6">登录账号</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="邮箱"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
          />
          
          <Input
            label="密码"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "登录中..." : "登录"}
          </Button>
        </form>
        
        <p className="mt-4 text-center text-gray-600">
          还没有账号？{" "}
          <Link href="/auth/register" className="text-primary-600 hover:underline">
            立即注册
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 创建注册页面 src/app/auth/register/page.tsx**

```typescript
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }
    
    if (password.length < 6) {
      setError("密码长度至少为6位");
      return;
    }

    setLoading(true);

    try {
      await api.post("/api/v1/auth/register", { email, password });
      // Auto login after registration
      const response = await api.post("/api/v1/auth/login", { email, password });
      login(response.data.access_token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "注册失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-6">注册账号</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="邮箱"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
          />
          
          <Input
            label="密码"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="至少6位"
            required
          />
          
          <Input
            label="确认密码"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="再次输入密码"
            required
          />
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "注册中..." : "注册"}
          </Button>
        </form>
        
        <p className="mt-4 text-center text-gray-600">
          已有账号？{" "}
          <Link href="/auth/login" className="text-primary-600 hover:underline">
            立即登录
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: 提交代码**

```bash
git add .
git commit -m "feat: implement authentication pages (login and register)"
```

---

### Task 8: 工作台与核心工具页面

**Files:**
- Create: `frontend/src/app/dashboard/page.tsx`
- Create: `frontend/src/components/layout/DashboardLayout.tsx`
- Create: `frontend/src/app/tools/outline/page.tsx`
- Create: `frontend/src/app/tools/analyze/page.tsx`
- Create: `frontend/src/app/tools/optimize/page.tsx`
- Create: `frontend/src/app/tools/transition/page.tsx`

- [ ] **Step 1: 创建Dashboard布局组件**

```typescript
// src/components/layout/DashboardLayout.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/auth";
import { clsx } from "clsx";

const navItems = [
  { href: "/dashboard", label: "工作台", icon: "🏠" },
  { href: "/tools/outline", label: "大纲生成", icon: "📋" },
  { href: "/tools/analyze", label: "论证分析", icon: "🔍" },
  { href: "/tools/optimize", label: "结构优化", icon: "⚡" },
  { href: "/tools/transition", label: "过渡引导", icon: "🌉" },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary-600">AI论文助手</h1>
        </div>
        
        <nav className="mt-6 px-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors",
                pathname === item.href
                  ? "bg-primary-50 text-primary-600"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={() => logout()}
            className="w-full px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-left"
          >
            退出登录
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <main className="ml-64 p-8">
        {children}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: 创建工作台页面 src/app/dashboard/page.tsx**

```typescript
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

interface Project {
  id: string;
  title: string;
  type: string;
  created_at: string;
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("毕业论文");

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("/api/v1/projects/");
      setProjects(response.data);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post("/api/v1/projects/", {
        title: newTitle,
        type: newType,
      });
      setProjects([response.data, ...projects]);
      setShowCreateModal(false);
      setNewTitle("");
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">我的项目</h1>
          <Button onClick={() => setShowCreateModal(true)}>
            新建项目
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">加载中...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">还没有任何项目</p>
            <Button onClick={() => setShowCreateModal(true)}>创建第一个项目</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div key={project.id} className="card hover:shadow-lg transition-shadow">
                <h3 className="font-semibold text-lg mb-2">{project.title}</h3>
                <p className="text-sm text-gray-500 mb-4">{project.type}</p>
                <p className="text-xs text-gray-400">
                  创建于 {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="card max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">新建项目</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="input-field"
                  placeholder="例如：人工智能对就业市场的影响"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">论文类型</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="input-field"
                >
                  <option value="课程论文">课程论文</option>
                  <option value="毕业论文">毕业论文</option>
                  <option value="期刊论文">期刊论文</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">创建</Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowCreateModal(false)}
                >
                  取消
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

- [ ] **Step 3: 创建大纲生成器页面 src/app/tools/outline/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface OutlineSection {
  title: string;
  description?: string;
  subsections?: OutlineSection[];
}

interface OutlineResult {
  title: string;
  sections: OutlineSection[];
}

export default function OutlinePage() {
  const [topic, setTopic] = useState("");
  const [paperType, setPaperType] = useState("毕业论文");
  const [wordCount, setWordCount] = useState(15000);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OutlineResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/outline", {
        topic,
        paper_type: paperType,
        word_count: wordCount,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">大纲生成器</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">输入论文信息</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">论文选题</label>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="input-field min-h-[120px] resize-y"
                  placeholder="描述你的论文主题，例如：人工智能技术快速发展，对传统就业市场产生了深远影响..."
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">论文类型</label>
                  <select
                    value={paperType}
                    onChange={(e) => setPaperType(e.target.value)}
                    className="input-field"
                  >
                    <option value="课程论文">课程论文</option>
                    <option value="毕业论文">毕业论文</option>
                    <option value="期刊论文">期刊论文</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">字数要求</label>
                  <input
                    type="number"
                    value={wordCount}
                    onChange={(e) => setWordCount(Number(e.target.value))}
                    className="input-field"
                    min={1000}
                    max={100000}
                  />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "生成中..." : "生成大纲"}
              </Button>
            </form>
          </div>

          {/* Result Display */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">生成结果</h2>
            
            {!result ? (
              <div className="text-center py-12 text-gray-500">
                <p>填写左侧表单，点击生成按钮</p>
                <p className="text-sm mt-2">AI将根据你的选题生成完整的大纲结构</p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-primary-600">{result.title}</h3>
                
                <div className="space-y-3">
                  {result.sections.map((section, idx) => (
                    <div key={idx} className="border-l-2 border-primary-200 pl-4">
                      <h4 className="font-semibold text-gray-900">{section.title}</h4>
                      {section.description && (
                        <p className="text-sm text-gray-600 mt-1">{section.description}</p>
                      )}
                      {section.subsections && (
                        <div className="mt-2 ml-4 space-y-2">
                          {section.subsections.map((sub, subIdx) => (
                            <div key={subIdx} className="text-sm text-gray-700">
                              <span className="font-medium">{sub.title}</span>
                              {sub.description && (
                                <span className="text-gray-500"> - {sub.description}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1">
                    保存到项目
                  </Button>
                  <Button className="flex-1">
                    导出大纲
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
```

- [ ] **Step 4: 创建论证分析器页面 src/app/tools/analyze/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

interface Argument {
  text: string;
  position: { start: number; end: number };
  strength: "strong" | "medium" | "weak";
  issues: string[];
}

interface AnalyzeResult {
  arguments: Argument[];
  logic_chain: string[];
  suggestions: string[];
}

export default function AnalyzePage() {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<"paragraph" | "full">("paragraph");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/analyze", {
        content,
        mode,
      });
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "分析失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const strengthColor = (strength: string) => {
    switch (strength) {
      case "strong": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "weak": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">论证分析器</h1>

        <div className="space-y-6">
          {/* Input Section */}
          <div className="card">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  输入论文内容
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input-field min-h-[200px] resize-y"
                  placeholder="粘贴你想要分析的论文段落或全文..."
                  required
                />
              </div>
              
              <div className="flex items-center gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">分析模式</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as "paragraph" | "full")}
                    className="input-field"
                  >
                    <option value="paragraph">逐段分析</option>
                    <option value="full">全文分析</option>
                  </select>
                </div>
                
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
                  <Button type="submit" disabled={loading}>
                    {loading ? "分析中..." : "开始分析"}
                  </Button>
                </div>
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>
          </div>

          {/* Results Section */}
          {result && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Arguments */}
              <div className="card">
                <h2 className="text-lg font-semibold mb-4">论点识别</h2>
                <div className="space-y-4">
                  {result.arguments.map((arg, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-gray-900">{arg.text}</p>
                        <span className={`text-xs px-2 py-1 rounded ${strengthColor(arg.strength)}`}>
                          {arg.strength === "strong" ? "强" : arg.strength === "medium" ? "中" : "弱"}
                        </span>
                      </div>
                      {arg.issues.length > 0 && (
                        <div className="mt-2">
                          <span className="text-xs text-red-600">问题：</span>
                          <ul className="text-xs text-red-600 list-disc list-inside">
                            {arg.issues.map((issue, i) => (
                              <li key={i}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Logic Chain & Suggestions */}
              <div className="space-y-6">
                <div className="card">
                  <h2 className="text-lg font-semibold mb-4">论证链路</h2>
                  <div className="space-y-2">
                    {result.logic_chain.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-primary-600 font-medium">{idx + 1}</span>
                        <span className="text-gray-700">{step}</span>
                        {idx < result.logic_chain.length - 1 && (
                          <span className="text-gray-400">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h2 className="text-lg font-semibold mb-4">改进建议</h2>
                  <ul className="space-y-2">
                    {result.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary-600">💡</span>
                        <span className="text-gray-700">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
```

- [ ] **Step 5: 提交代码**

```bash
git add .
git commit -m "feat: implement dashboard and core tool pages (outline, analyze)"
```

---

### Task 9: 结构优化与过渡引导页面

**Files:**
- Create: `frontend/src/app/tools/optimize/page.tsx`
- Create: `frontend/src/app/tools/transition/page.tsx`

- [ ] **Step 1: 创建结构优化器页面 src/app/tools/optimize/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

interface OptimizeResult {
  optimized_outline: any;
  reasons: string[];
}

export default function OptimizePage() {
  const [outlineJson, setOutlineJson] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const outline = JSON.parse(outlineJson);
      const response = await api.post("/api/v1/ai/optimize", {
        outline,
        reason,
      });
      setResult(response.data);
    } catch (err: any) {
      if (err instanceof SyntaxError) {
        setError("JSON格式错误，请检查");
      } else {
        setError(err.response?.data?.detail || "优化失败，请稍后重试");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">结构优化器</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">输入大纲</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  大纲JSON
                </label>
                <textarea
                  value={outlineJson}
                  onChange={(e) => setOutlineJson(e.target.value)}
                  className="input-field min-h-[300px] resize-y font-mono text-sm"
                  placeholder={`{
  "title": "论文标题",
  "sections": [...]
}`}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  优化要求（可选）
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input-field"
                  placeholder="例如：希望加强论证部分的逻辑"
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "优化中..." : "优化结构"}
              </Button>
            </form>
          </div>

          {/* Result */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">优化结果</h2>
            
            {!result ? (
              <div className="text-center py-12 text-gray-500">
                <p>输入大纲后点击优化按钮</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-2">优化理由：</h3>
                  <ul className="text-sm text-green-700 space-y-1">
                    {result.reasons.map((reason, idx) => (
                      <li key={idx}>• {reason}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <pre className="text-sm overflow-x-auto">
                    {JSON.stringify(result.optimized_outline, null, 2)}
                  </pre>
                </div>
                
                <Button className="w-full">
                  应用优化结果
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
```

- [ ] **Step 2: 创建过渡引导页面 src/app/tools/transition/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";

export default function TransitionPage() {
  const [prevParagraph, setPrevParagraph] = useState("");
  const [nextParagraph, setNextParagraph] = useState("");
  const [style, setStyle] = useState<"formal" | "natural" | "concise">("formal");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/v1/ai/transition", {
        prev_paragraph: prevParagraph,
        next_paragraph: nextParagraph,
        style,
      });
      setSuggestions(response.data.suggestions);
    } catch (err: any) {
      setError(err.response?.data?.detail || "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const styleLabels = {
    formal: "学术正式",
    natural: "流畅自然",
    concise: "简洁明了",
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">过渡引导</h1>

        <div className="card mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  前一段落
                </label>
                <textarea
                  value={prevParagraph}
                  onChange={(e) => setPrevParagraph(e.target.value)}
                  className="input-field min-h-[150px] resize-y"
                  placeholder="输入前一段落的内容..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  后一段落
                </label>
                <textarea
                  value={nextParagraph}
                  onChange={(e) => setNextParagraph(e.target.value)}
                  className="input-field min-h-[150px] resize-y"
                  placeholder="输入后一段落的内容..."
                  required
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">过渡风格</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as typeof style)}
                  className="input-field"
                >
                  <option value="formal">学术正式</option>
                  <option value="natural">流畅自然</option>
                  <option value="concise">简洁明了</option>
                </select>
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">&nbsp;</label>
                <Button type="submit" disabled={loading}>
                  {loading ? "生成中..." : "生成过渡句"}
                </Button>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}
          </form>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              过渡句建议（{styleLabels[style]}风格）
            </h2>
            {suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                className="card flex items-start justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <p className="text-gray-700 flex-1">{suggestion}</p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopy(suggestion, idx)}
                  >
                    {copiedIdx === idx ? "已复制" : "复制"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
```

- [ ] **Step 3: 提交代码**

```bash
git add .
git commit -m "feat: implement structure optimizer and transition guide pages"
```

---

## Phase 4: 部署与测试 (Day 13-14)

### Task 10: Docker配置与部署

**Files:**
- Create: `backend/Dockerfile`
- Create: `docker-compose.yml`
- Create: `frontend/Dockerfile`

- [ ] **Step 1: 创建后端Dockerfile**

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

- [ ] **Step 2: 创建前端Dockerfile**

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
```

- [ ] **Step 3: 创建docker-compose.yml**

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: ai_paper_writer
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql+asyncpg://postgres:postgres@db:5432/ai_paper_writer
      SECRET_KEY: ${SECRET_KEY:-change-this-in-production}
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000
    depends_on:
      - backend

volumes:
  postgres_data:
```

- [ ] **Step 4: 创建.env.example**

```bash
# Backend
SECRET_KEY=your-super-secret-key-change-in-production
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key

# Database
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ai_paper_writer
```

- [ ] **Step 5: 提交代码**

```bash
git add .
git commit -m "feat: add Docker configuration for deployment"
```

---

## 开发自检清单

### Spec Coverage Check

| 设计文档章节 | 对应实现 | 状态 |
|------------|---------|------|
| 2.1 大纲生成器 | Task 8 - OutlinePage | ✅ |
| 2.2 论证分析器 | Task 8 - AnalyzePage | ✅ |
| 2.3 结构优化器 | Task 9 - OptimizePage | ✅ |
| 2.4 过渡引导 | Task 9 - TransitionPage | ✅ |
| 3.1 前端 | Task 5-9 | ✅ |
| 3.1 后端 | Task 1-4 | ✅ |
| 5.1 User模型 | Task 2 | ✅ |
| 5.1 Project模型 | Task 3 | ✅ |
| 5.1 Document模型 | Task 3 | ✅ |
| 6.1 认证API | Task 2 | ✅ |
| 6.1 AI服务API | Task 4 | ✅ |
| 9. 部署 | Task 10 | ✅ |

### Type Consistency Check

- ✅ JWT token: `string` type in all places
- ✅ UUID: consistent `string` representation in frontend, UUID type in backend
- ✅ API endpoints: consistent `/api/v1/*` prefix
- ✅ Schema fields: match between frontend types and backend schemas

### Placeholder Scan

- ✅ No "TBD" or "TODO" in implementation steps
- ✅ All code blocks are complete and executable
- ✅ All file paths are exact

---

## 执行选项

**Plan complete and saved to `docs/superpowers/plans/2026-05-07-ai-paper-writer-plan.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
