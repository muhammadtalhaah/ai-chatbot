import { Button, Tooltip } from "antd";
import { Bug, Copy, RefreshCcw, RotateCcw, Search, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Citation, Role } from "@/types";

interface MessageActionsProps {
  role: Role;
  citations: Citation[];
  onViewSources: () => void;
}

const iconSize = 16;

const MessageActions = ({ role, citations, onViewSources }: MessageActionsProps) => {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Message actions">
      <Tooltip title="Copy">
        <Button aria-label="Copy" icon={<Copy size={iconSize} aria-hidden="true" />} />
      </Tooltip>
      <Tooltip title="Regenerate">
        <Button aria-label="Regenerate" icon={<RefreshCcw size={iconSize} aria-hidden="true" />} />
      </Tooltip>
      <Tooltip title="Retry with another model">
        <Button aria-label="Retry with another model" icon={<RotateCcw size={iconSize} aria-hidden="true" />} />
      </Tooltip>
      <Tooltip title="Good response">
        <Button aria-label="Good response" icon={<ThumbsUp size={iconSize} aria-hidden="true" />} />
      </Tooltip>
      <Tooltip title="Bad response">
        <Button aria-label="Bad response" icon={<ThumbsDown size={iconSize} aria-hidden="true" />} />
      </Tooltip>
      <Tooltip title="View sources">
        <Button
          aria-label="View sources"
          disabled={citations.length === 0}
          onClick={onViewSources}
          icon={<Search size={iconSize} aria-hidden="true" />}
        />
      </Tooltip>
      {role === "admin" ? (
        <Tooltip title="View trace">
          <Button aria-label="View trace" icon={<Bug size={iconSize} aria-hidden="true" />} />
        </Tooltip>
      ) : null}
    </div>
  );
};

export default MessageActions;
