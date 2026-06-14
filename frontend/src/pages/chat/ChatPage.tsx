import { useReducer, useState } from "react";
import { Button, Input, Tag } from "antd";
import { Send } from "lucide-react";
import {
  chatStreamReducer,
  initialChatStreamState,
} from "./chatStreamReducer";
import { ActivityTimeline, ChatControls, CitationsPanel, MessageActions } from "./components";
import { useAuth } from "@/context";
import { streamMockAssistantResponse } from "@/services";
import type { ChatMessage, ChatMode, Citation } from "@/types";

const newId = () => `local_${Date.now()}_${Math.random().toString(16).slice(2)}`;

const ChatPage = () => {
  const { user } = useAuth();
  const [mode, setMode] = useState<ChatMode>("auto");
  const [model, setModel] = useState("auto");
  const [forceWebSearch, setForceWebSearch] = useState(false);
  const [input, setInput] = useState("What does the handbook say about leave?");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamState, dispatch] = useReducer(chatStreamReducer, initialChatStreamState);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [latestCitations, setLatestCitations] = useState<Citation[]>([]);

  const handleSubmit = async () => {
    if (!input.trim() || isStreaming) return;
    const payload = {
      content: input.trim(),
      mode,
      model,
      forceWebSearch,
    };
    setMessages((current) => [
      ...current,
      { id: newId(), role: "user", content: payload.content, status: "completed" },
    ]);
    setInput("");
    dispatch({ event: "stream.reset", data: {} });
    setIsStreaming(true);
    const { citations, answer } = await streamMockAssistantResponse(payload, dispatch);
    setLatestCitations(citations);
    setMessages((current) => [
      ...current,
      {
        id: newId(),
        role: "assistant",
        content: answer,
        status: "completed",
        citations,
      },
    ]);
    setIsStreaming(false);
  };

  const answerText = streamState.content;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">Chat</h1>
          <p className="muted-text m-0">General, private RAG, web research, and auto routing.</p>
        </div>
        {streamState.usage ? (
          <Tag color="blue">
            {streamState.usage.inputTokens + streamState.usage.outputTokens} tokens · $
            {streamState.usage.cost.toFixed(3)}
          </Tag>
        ) : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="grid gap-4 rounded-md border border-[#e5e9f0] bg-white p-4">
          <ChatControls
            mode={mode}
            model={model}
            forceWebSearch={forceWebSearch}
            onModeChange={setMode}
            onModelChange={setModel}
            onForceWebSearchChange={setForceWebSearch}
          />
          <div className="grid min-h-[320px] content-start gap-3 rounded-md border border-[#edf0f5] bg-[#fbfcfe] p-4">
            {messages.length === 0 && !answerText ? (
              <div className="muted-text">Start a conversation using the composer below.</div>
            ) : null}
            {messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-[760px] rounded-md border p-3 ${
                  message.role === "user"
                    ? "ml-auto border-[#c8d7ff] bg-[#eef4ff]"
                    : "border-[#d9ebe6] bg-[#f1fbf8]"
                }`}
              >
                <div className="text-sm font-semibold text-[#172033]">{message.role}</div>
                <p className="m-0 whitespace-pre-wrap text-[#243044]">{message.content}</p>
              </article>
            ))}
            {answerText ? (
              <article className="max-w-[760px] rounded-md border border-[#d9ebe6] bg-[#f1fbf8] p-3">
                <div className="text-sm font-semibold text-[#172033]">assistant</div>
                <p className="m-0 whitespace-pre-wrap text-[#243044]">{answerText}</p>
                <div className="mt-3">
                  <MessageActions
                    role={user?.role ?? "basic_user"}
                    citations={latestCitations}
                    onViewSources={() => setSourcesOpen(true)}
                  />
                </div>
              </article>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Input.TextArea
              aria-label="Message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onPressEnter={(event) => {
                if (!event.shiftKey) {
                  event.preventDefault();
                  void handleSubmit();
                }
              }}
              rows={3}
            />
            <Button
              type="primary"
              aria-label="Send message"
              icon={<Send size={18} aria-hidden="true" />}
              loading={isStreaming}
              onClick={() => void handleSubmit()}
            />
          </div>
        </section>

        <aside className="rounded-md border border-[#e5e9f0] bg-white p-4">
          <h2 className="m-0 mb-4 text-base font-semibold text-[#172033]">Activity</h2>
          <ActivityTimeline steps={streamState.activity} />
        </aside>
      </div>

      <CitationsPanel
        open={sourcesOpen}
        citations={latestCitations}
        onClose={() => setSourcesOpen(false)}
      />
    </div>
  );
};

export default ChatPage;
