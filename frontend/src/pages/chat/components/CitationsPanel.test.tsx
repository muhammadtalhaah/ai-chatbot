import { render, screen } from "@testing-library/react";
import CitationsPanel from "./CitationsPanel";
import type { Citation } from "@/types";

const citations: Citation[] = [
  {
    id: "cite_1",
    type: "document",
    title: "Employee Handbook",
    documentId: "doc_1",
    headingPath: ["Benefits", "Leave Policy"],
    pageNumber: 4,
    snippet: "Matched source text.",
  },
];

it("renders citations after the answer is complete", () => {
  render(<CitationsPanel open citations={citations} onClose={vi.fn()} />);

  expect(screen.getByText("Employee Handbook")).toBeInTheDocument();
  expect(screen.getByText("Benefits / Leave Policy")).toBeInTheDocument();
});

