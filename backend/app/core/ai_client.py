import json
from typing import Optional
import httpx
from app.config import get_settings

settings = get_settings()

class AIClient:
    def __init__(self):
        self.openai_key = settings.OPENAI_API_KEY
        self.anthropic_key = settings.ANTHROPIC_API_KEY
        self.mimo_key = settings.MIMO_API_KEY

    async def chat_openai(
        self,
        messages: list[dict],
        model: str = "gpt-4",
        temperature: float = 0.7
    ) -> str:
        if not self.openai_key:
            raise ValueError("OpenAI API key not configured")

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.openai_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": temperature
                },
                timeout=60.0
            )
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"]

    async def chat_claude(
        self,
        messages: list[dict],
        model: str = "claude-3-sonnet-20240229",
        temperature: float = 0.7
    ) -> str:
        if not self.anthropic_key:
            raise ValueError("Anthropic API key not configured")

        # Convert messages format for Claude
        system = ""
        claude_messages = []
        for msg in messages:
            if msg["role"] == "system":
                system = msg["content"]
            else:
                claude_messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })

        async with httpx.AsyncClient() as client:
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
                    "messages": claude_messages,
                    "temperature": temperature
                },
                timeout=60.0
            )
            response.raise_for_status()
            return response.json()["content"][0]["text"]

    async def chat_mimo(
        self,
        messages: list[dict],
        model: str = "mimo-v2.5-pro",
        temperature: float = 0.7
    ) -> str:
        if not self.mimo_key:
            raise ValueError("MiMo API key not configured")

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.mi-mo.ai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.mimo_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": temperature
                },
                timeout=60.0
            )
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"]

ai_client = AIClient()
