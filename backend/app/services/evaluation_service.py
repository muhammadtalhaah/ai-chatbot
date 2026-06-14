class EvaluationService:
    async def enqueue_feedback_case(self, message_id: str, rating: str) -> dict[str, str]:
        return {"messageId": message_id, "rating": rating, "status": "queued_for_future_eval"}

