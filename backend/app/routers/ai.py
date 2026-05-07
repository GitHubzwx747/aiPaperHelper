from fastapi import APIRouter, HTTPException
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
    try:
        return await generate_outline(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Outline generation failed: {str(e)}")

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_content(request: AnalyzeRequest):
    try:
        return await analyze_argument(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/optimize", response_model=OptimizeResponse)
async def optimize_outline(request: OptimizeRequest):
    try:
        return await optimize_structure(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Optimization failed: {str(e)}")

@router.post("/transition", response_model=TransitionResponse)
async def create_transition(request: TransitionRequest):
    try:
        return await generate_transition(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transition generation failed: {str(e)}")
