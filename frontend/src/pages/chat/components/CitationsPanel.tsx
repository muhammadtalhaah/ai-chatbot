import { Button, Drawer, List, Tag } from "antd";
import { ExternalLink } from "lucide-react";
import type { Citation } from "@/types";

interface CitationsPanelProps {
  open: boolean;
  citations: Citation[];
  onClose: () => void;
}

const CitationsPanel = ({ open, citations, onClose }: CitationsPanelProps) => {
  return (
    <Drawer title="Sources" open={open} onClose={onClose} width={420}>
      <List
        dataSource={citations}
        locale={{ emptyText: "No citations for this answer" }}
        renderItem={(citation) => (
          <List.Item
            actions={
              citation.url
                ? [
                    <Button
                      key="open"
                      href={citation.url}
                      target="_blank"
                      rel="noreferrer"
                      icon={<ExternalLink size={16} aria-hidden="true" />}
                    >
                      Open
                    </Button>,
                  ]
                : []
            }
          >
            <List.Item.Meta
              title={
                <div className="flex items-center gap-2">
                  <span>{citation.title}</span>
                  <Tag>{citation.type}</Tag>
                </div>
              }
              description={
                <div>
                  <p>{citation.snippet}</p>
                  {citation.headingPath.length > 0 ? (
                    <p className="muted-text">{citation.headingPath.join(" / ")}</p>
                  ) : null}
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Drawer>
  );
};

export default CitationsPanel;

