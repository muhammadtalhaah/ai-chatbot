import { useQuery } from "@tanstack/react-query";
import { Tag } from "antd";
import { AppTable, StateBlock } from "@/components/shared";
import { mockConversations } from "@/services";
import type { Conversation } from "@/types";

const fetchConversations = async () => mockConversations;

const ConversationsPage = () => {
  const query = useQuery({ queryKey: ["conversations"], queryFn: fetchConversations });
  const data = query.data ?? [];

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="section-title">Conversations</h1>
        <p className="muted-text m-0">Saved conversation history scoped to the current user.</p>
      </div>
      <StateBlock loading={query.isLoading} error={query.isError} empty={data.length === 0}>
        <AppTable<Conversation>
          dataSource={data}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: "Title", dataIndex: "title" },
            { title: "Mode", dataIndex: "mode", render: (mode) => <Tag>{mode}</Tag> },
            { title: "Status", dataIndex: "status" },
            { title: "Updated", dataIndex: "updatedAt" },
          ]}
        />
      </StateBlock>
    </section>
  );
};

export default ConversationsPage;

