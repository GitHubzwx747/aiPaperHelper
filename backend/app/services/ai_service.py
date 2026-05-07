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

    try:
        response = await ai_client.chat_openai([
            {"role": "system", "content": "你是一个专业的学术论文写作助手。"},
            {"role": "user", "content": prompt}
        ])
    except Exception as e:
        # Fallback to Claude if OpenAI fails
        response = await ai_client.chat_claude([
            {"role": "system", "content": "You are a professional academic writing assistant."},
            {"role": "user", "content": prompt}
        ])

    # Parse JSON response
    try:
        data = json.loads(response)
        return OutlineResponse(**data)
    except json.JSONDecodeError:
        # If response is not valid JSON, wrap it
        return OutlineResponse(
            title="论文标题",
            sections=[OutlineSection(title=response)]
        )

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

    try:
        data = json.loads(response)
        return AnalyzeResponse(**data)
    except json.JSONDecodeError:
        return AnalyzeResponse(
            arguments=[Argument(
                text=request.content[:100],
                position={"start": 0, "end": 100},
                strength="medium",
                issues=["无法解析AI返回结果"]
            )],
            logic_chain=[],
            suggestions=["请重试"]
        )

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

    try:
        data = json.loads(response)
        return OptimizeResponse(**data)
    except json.JSONDecodeError:
        return OptimizeResponse(
            optimized_outline=request.outline,
            reasons=["无法解析优化结果，请重试"]
        )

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
            {"role": "system", "content": "You are a professional academic writing assistant."},
            {"role": "user", "content": prompt}
        ])

    suggestions = [s.strip() for s in response.split("\n") if s.strip()]
    return TransitionResponse(suggestions=suggestions if suggestions else ["请重试"])
