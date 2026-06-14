import type { ChatMode, Citation, SendMessagePayload, SseEvent } from "@/types";

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

const routeForPayload = (payload: SendMessagePayload): ChatMode => {
  if (payload.forceWebSearch || payload.mode === "web") return "web";
  if (payload.mode === "auto" && /document|policy|handbook|uploaded/i.test(payload.content)) {
    return "rag";
  }
  if (payload.mode === "auto" && /latest|today|current|news/i.test(payload.content)) {
    return "web";
  }
  return payload.mode === "auto" ? "general" : payload.mode;
};

export const streamMockAssistantResponse = async (
  payload: SendMessagePayload,
  onEvent: (event: SseEvent) => void,
): Promise<{ citations: Citation[]; answer: string }> => {
  const route = routeForPayload(payload);
  const selectedModel = payload.model === "auto" ? "openai:gpt-4.1-mini" : payload.model;
  onEvent({ event: "agent.status", data: { label: "Analyzing request", step: "router" } });
  await delay(20);
  onEvent({
    event: "router.decision",
    data: {
      route,
      selectedModel,
      retrievalStrategy: route === "rag" ? "hybrid_rag" : route === "web" ? "tavily_snippets" : "direct_chat",
      webSearch: route === "web",
      reason: route === "rag" ? "Private knowledge requested." : "No private retrieval required.",
      sensitivity: route === "rag" ? "internal" : "public",
      requiresCitations: route !== "general",
      confidencePolicy: route === "rag" ? "strict" : "standard",
    },
  });
  await delay(20);

  const citations: Citation[] = [];
  let answer =
    "This is a runnable skeleton response. Provider calls are stubbed until keys are configured.";
  if (route === "rag") {
    onEvent({ event: "retrieval.started", data: { strategy: "hybrid", topK: 12 } });
    await delay(20);
    const matched = /handbook|benefits|leave/i.test(payload.content);
    onEvent({
      event: "retrieval.completed",
      data: { chunks: matched ? 1 : 0, topScore: matched ? 0.82 : 0.42 },
    });
    answer = matched
      ? "The uploaded handbook says eligible employees can use the documented leave policy."
      : "I could not find that in your documents.";
    if (matched) {
      citations.push({
        id: "cite_handbook",
        type: "document",
        title: "Employee Handbook",
        documentId: "doc_handbook",
        headingPath: ["Benefits", "Leave Policy"],
        pageNumber: 4,
        snippet: "Matched handbook chunk with strong confidence.",
      });
    }
  }
  if (route === "web") {
    onEvent({ event: "retrieval.started", data: { strategy: "tavily_snippets", topK: 5 } });
    await delay(20);
    onEvent({ event: "retrieval.completed", data: { chunks: 1, topScore: 0.76 } });
    answer = "Based on a Tavily-style snippet, here is a cited public research starting point.";
    citations.push({
      id: "cite_web",
      type: "web",
      title: "Tavily snippet placeholder",
      url: "https://example.com/search-result",
      headingPath: [],
      snippet: "Search snippets are used by default.",
    });
  }

  for (const token of answer.split(" ")) {
    onEvent({ event: "generation.token", data: { token: `${token} ` } });
    await delay(8);
  }
  onEvent({ event: "citation.ready", data: { count: citations.length, citations } });
  onEvent({ event: "usage.final", data: { inputTokens: 12, outputTokens: 18, cost: 0 } });
  return { citations, answer };
};
