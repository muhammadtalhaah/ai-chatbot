import { Timeline } from "antd";
import type { ActivityStep } from "../chatStreamReducer";

const ActivityTimeline = ({ steps }: { steps: ActivityStep[] }) => {
  return (
    <Timeline
      items={steps.map((step) => ({
        color: step.status === "active" ? "blue" : "green",
        children: <span>{step.label}</span>,
      }))}
    />
  );
};

export default ActivityTimeline;

