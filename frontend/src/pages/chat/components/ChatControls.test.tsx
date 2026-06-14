import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatControls from "./ChatControls";

it("changes mode and model controls", async () => {
  const user = userEvent.setup();
  const onModeChange = vi.fn();
  const onModelChange = vi.fn();

  render(
    <ChatControls
      mode="auto"
      model="auto"
      forceWebSearch={false}
      onModeChange={onModeChange}
      onModelChange={onModelChange}
      onForceWebSearchChange={vi.fn()}
    />,
  );

  await user.click(screen.getByText("RAG"));
  expect(onModeChange).toHaveBeenCalledWith("rag");

  await user.click(screen.getByRole("combobox", { name: "Model selector" }));
  await user.click(screen.getByText("OpenAI GPT-4.1"));
  expect(onModelChange).toHaveBeenCalledWith("openai:gpt-4.1");
});
