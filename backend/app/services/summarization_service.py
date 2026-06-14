class SummarizationService:
    async def summarize(self, text: str) -> str:
        return text[:240]

