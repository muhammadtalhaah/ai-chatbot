import { render, screen } from "@testing-library/react";
import MessageActions from "./MessageActions";

it("shows trace action only for admins", () => {
  const { rerender } = render(<MessageActions role="power_user" citations={[]} onViewSources={vi.fn()} />);

  expect(screen.queryByLabelText("View trace")).not.toBeInTheDocument();

  rerender(<MessageActions role="admin" citations={[]} onViewSources={vi.fn()} />);

  expect(screen.getByLabelText("View trace")).toBeInTheDocument();
});

