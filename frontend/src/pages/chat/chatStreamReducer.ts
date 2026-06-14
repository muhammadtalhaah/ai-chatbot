import type { Citation, RouterDecision, SseEvent, UsageFinal } from "@/types";

export interface ActivityStep {
  id: string;
  label: string;
  status: "done" | "active";
}

export interface ChatStreamState {
  activity: ActivityStep[];
  content: string;
  citations: Citation[];
  usage?: UsageFinal;
  routerDecision?: RouterDecision;
  isComplete: boolean;
  error?: string;
}

export const initialChatStreamState: ChatStreamState = {
  activity: [],
  content: "",
  citations: [],
  isComplete: false,
};

const eventLabels: Record<string, string> = {
  "agent.status": "Analyzing request",
  "router.decision": "Selected route",
  "retrieval.started": "Searching sources",
  "retrieval.completed": "Sources reviewed",
  "citation.ready": "Sources ready",
  "usage.final": "Usage calculated",
};

const addStep = (state: ChatStreamState, event: string, label?: string): ActivityStep[] => {
  const nextLabel = label ?? eventLabels[event] ?? event;
  const previous = state.activity.map((step) => ({ ...step, status: "done" as const }));
  return [...previous, { id: `${event}-${previous.length}`, label: nextLabel, status: "active" }];
};

export const chatStreamReducer = (
  state: ChatStreamState,
  event: SseEvent,
): ChatStreamState => {
  switch (event.event) {
    case "stream.reset":
      return initialChatStreamState;
    case "agent.status":
      return {
        ...state,
        activity: addStep(state, event.event, String(event.data.label ?? eventLabels[event.event])),
      };
    case "router.decision":
      return {
        ...state,
        routerDecision: event.data as unknown as RouterDecision,
        activity: addStep(state, event.event),
      };
    case "retrieval.started":
    case "retrieval.completed":
    case "citation.ready":
      return { ...state, activity: addStep(state, event.event) };
    case "generation.token":
      return { ...state, content: `${state.content}${String(event.data.token ?? "")}` };
    case "usage.final":
      return {
        ...state,
        usage: event.data as unknown as UsageFinal,
        activity: addStep(state, event.event),
        isComplete: true,
      };
    case "error":
      return { ...state, error: String(event.data.message ?? "Stream failed"), isComplete: true };
    default:
      return state;
  }
};
