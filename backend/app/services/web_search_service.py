from pydantic import BaseModel

from app.schemas.chat import Citation
from app.schemas.common import CitationType


class WebSearchResult(BaseModel):
    citations: list[Citation]
    answer: str
    metadata: list[dict[str, str]]


class WebSearchService:
    async def search(self, query: str) -> WebSearchResult:
        citation = Citation(
            type=CitationType.web,
            title="Tavily snippet placeholder",
            url="https://example.com/search-result",
            snippet="Search snippets are used by default in the runnable skeleton.",
        )
        return WebSearchResult(
            citations=[citation],
            answer=f"Based on a Tavily-style snippet, here is a cited starting point for: {query}",
            metadata=[{"provider": "tavily", "mode": "snippets"}],
        )

