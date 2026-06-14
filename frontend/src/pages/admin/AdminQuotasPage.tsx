import { useQuery } from "@tanstack/react-query";
import { InputNumber, Progress, Tag } from "antd";
import { AppTable, StateBlock } from "@/components/shared";
import { mockQuotas } from "@/services";
import type { Quota } from "@/types";

const fetchQuotas = async () => mockQuotas;

const AdminQuotasPage = () => {
  const query = useQuery({ queryKey: ["admin-quotas"], queryFn: fetchQuotas });
  const data = query.data ?? [];

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="section-title">Quotas</h1>
        <p className="muted-text m-0">Token, request, web, and upload quota assignment.</p>
      </div>
      <StateBlock loading={query.isLoading} error={query.isError} empty={data.length === 0}>
        <AppTable<Quota>
          dataSource={data}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: "Quota", dataIndex: "quotaType" },
            { title: "Scope", dataIndex: "role", render: (role) => <Tag>{role ?? "user"}</Tag> },
            {
              title: "Usage",
              render: (_, record) => (
                <Progress percent={Math.round((record.used / record.limit) * 100)} size="small" />
              ),
            },
            {
              title: "Limit",
              render: (_, record) => <InputNumber min={0} value={record.limit} aria-label="Quota limit" />,
            },
          ]}
        />
      </StateBlock>
    </section>
  );
};

export default AdminQuotasPage;

