from pydantic import BaseModel
from typing import Literal, Optional
from uuid import UUID

class OutlineRequest(BaseModel):
    topic: str
    paper_type: str = "毕业论文"
    word_count: int = 15000

class OutlineSection(BaseModel):
    title: str
    description: Optional[str] = None
    subsections: list["OutlineSection"] = []

class OutlineResponse(BaseModel):
    title: str
    sections: list[OutlineSection]

class AnalyzeRequest(BaseModel):
    content: str
    mode: Literal["paragraph", "full"] = "paragraph"

class Argument(BaseModel):
    text: str
    position: dict
    strength: Literal["strong", "medium", "weak"]
    issues: list[str] = []

class AnalyzeResponse(BaseModel):
    arguments: list[Argument]
    logic_chain: list[str]
    suggestions: list[str]

class OptimizeRequest(BaseModel):
    outline: dict
    reason: Optional[str] = None

class OptimizeResponse(BaseModel):
    optimized_outline: dict
    reasons: list[str]

class TransitionRequest(BaseModel):
    prev_paragraph: str
    next_paragraph: str
    style: Literal["formal", "natural", "concise"] = "formal"

class TransitionResponse(BaseModel):
    suggestions: list[str]
