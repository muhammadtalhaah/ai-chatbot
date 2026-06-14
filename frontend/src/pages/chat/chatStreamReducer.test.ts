import { chatStreamReducer, initialChatStreamState } from "./chatStreamReducer";
import type { SseEvent } from "@/types";

const reduceEvents = (events: SseEvent[]) =>
  events.reduce(chatStreamReducer, initialChatStreamState);

it("accumulates streaming tokens and final usage", () => {
  const state = reduceEvents([
    { event: "agent.status", data: { label: "Analyzing request" } },
    {
      event: "router.decision",
      data: {
        route: "rag",
        selectedModel: "openai:gpt-4.1",
        retrievalStrategy: "hybrid_rag",
        webSearch: false,
        reason: "Private knowledge requested.",
        sensitivity: "internal",
        requiresCitations: true,
        confidencePolicy: "strict",
      },
    },
    { event: "generation.token", data: { token: "Hello " } },
    { event: "generation.token", data: { token: "world" } },
    { event: "usage.final", data: { inputTokens: 2, outputTokens: 2, cost: 0 } },
  ]);

  expect(state.content).toBe("Hello world");
  expect(state.isComplete).toBe(true);
  expect(state.routerDecision?.route).toBe("rag");
  expect(state.activity.map((step) => step.label)).toContain("Usage calculated");
});

it("resets stream state for a new request", () => {
  const state = chatStreamReducer(
    { ...initialChatStreamState, content: "old", isComplete: true },
    { event: "stream.reset", data: {} },
  );

  expect(state).toEqual(initialChatStreamState);
});

