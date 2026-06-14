import { useQuery } from "@tanstack/react-query";
import { Descriptions, Input, List, Tag } from "antd";
import { useState } from "react";
import { mockTrace } from "@/services";

const fetchTrace = async (requestId: string) => ({ ...mockTrace, requestId });

const AdminDebugPage = () => {
  const [requestId, setRequestId] = useState("req_demo");
  const query = useQuery({
    queryKey: ["debug-trace", requestId],
    queryFn: () => fetchTrace(requestId),
    enabled: requestId.length > 0,
  });
  const trace = query.data ?? mockTrace;

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="section-title">Debug Trace</h1>
        <p className="muted-text m-0">Request trace viewer for router, retrieval, citations, and usage.</p>
      </div>
      <Input.Search
        aria-label="Request ID"
        value={requestId}
        onChange={(event) => setRequestId(event.target.value)}
        onSearch={setRequestId}
        enterButton="Load"
      />
      <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="Request">{trace.requestId}</Descriptions.Item>
          <Descriptions.Item label="Model">{trace.selectedModel}</Descriptions.Item>
          <Descriptions.Item label="Chain">{trace.chain}</Descriptions.Item>
          <Descriptions.Item label="Route">
            <Tag>{trace.routerDecision.route}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Latency">{trace.latencyMs} ms</Descriptions.Item>
          <Descriptions.Item label="Final answer">{trace.finalResponse}</Descriptions.Item>
        </Descriptions>
      </div>
      <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
        <h2 className="m-0 mb-3 text-base font-semibold text-[#172033]">Events</h2>
        <List
          dataSource={trace.events}
          renderItem={(event) => (
            <List.Item>
              <List.Item.Meta title={event.event} description={JSON.stringify(event.data)} />
            </List.Item>
          )}
        />
      </div>
    </section>
  );
};

export default AdminDebugPage;

