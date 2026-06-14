import { Select, Segmented, Switch, Upload } from "antd";
import { FileUp } from "lucide-react";
import { MODE_OPTIONS, MODEL_OPTIONS } from "@/config";
import type { ChatMode } from "@/types";

interface ChatControlsProps {
  mode: ChatMode;
  model: string;
  forceWebSearch: boolean;
  onModeChange: (mode: ChatMode) => void;
  onModelChange: (model: string) => void;
  onForceWebSearchChange: (checked: boolean) => void;
}

const ChatControls = ({
  mode,
  model,
  forceWebSearch,
  onModeChange,
  onModelChange,
  onForceWebSearchChange,
}: ChatControlsProps) => {
  return (
    <div className="grid gap-4 lg_tablet:grid-cols-[1fr_260px_180px]">
      <label className="grid gap-2 text-sm font-medium text-[#172033]">
        Mode
        <Segmented
          aria-label="Chat mode"
          options={MODE_OPTIONS}
          value={mode}
          onChange={(value) => onModeChange(value as ChatMode)}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-[#172033]">
        Model
        <Select
          aria-label="Model selector"
          options={MODEL_OPTIONS}
          value={model}
          onChange={(value) => onModelChange(value)}
        />
      </label>
      <label className="flex items-center gap-3 pt-6 text-sm font-medium text-[#172033]">
        <Switch checked={forceWebSearch} onChange={onForceWebSearchChange} />
        Force web search
      </label>
      <Upload.Dragger
        className="lg_tablet:col-span-3"
        beforeUpload={() => false}
        multiple
        showUploadList={false}
      >
        <div className="flex items-center justify-center gap-2 py-2 text-[#445066]">
          <FileUp size={18} aria-hidden="true" />
          <span>Drop chat attachments here</span>
        </div>
      </Upload.Dragger>
    </div>
  );
};

export default ChatControls;
