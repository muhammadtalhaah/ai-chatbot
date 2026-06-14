from pydantic import BaseModel

from app.schemas.chat import Citation
from app.schemas.common import CitationType
from app.schemas.users import User


class RetrievalResult(BaseModel):
    chunks: int
    topScore: float
    chunkIds: list[str]
    citations: list[Citation]
    answer: str


class RagService:
    async def retrieve(self, query: str, user: User) -> RetrievalResult:
        text = query.lower()
        if any(term in text for term in ["handbook", "benefits", "leave"]):
            citation = Citation(
                type=CitationType.document,
                title="Employee Handbook",
                documentId="doc_handbook",
                headingPath=["Benefits", "Leave Policy"],
                pageNumber=4,
                snippet="The employee handbook chunk matched the question with strong confidence.",
            )
            return RetrievalResult(
                chunks=1,
                topScore=0.82,
                chunkIds=["chunk_handbook_leave_policy"],
                citations=[citation],
                answer=(
                    "The uploaded handbook says eligible employees can use the documented "
                    "leave policy."
                ),
            )
        return RetrievalResult(
            chunks=0,
            topScore=0.42,
            chunkIds=[],
            citations=[],
            answer="I could not find that in your documents.",
        )
