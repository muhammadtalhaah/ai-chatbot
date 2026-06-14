import { useQuery } from "@tanstack/react-query";
import { Button, Tag, Upload } from "antd";
import { FileUp } from "lucide-react";
import { AppTable, StateBlock } from "@/components/shared";
import { useAuth } from "@/context";
import { mockDocuments } from "@/services";
import type { WorkspaceDocument } from "@/types";

const fetchDocuments = async () => mockDocuments;

const DocumentsPage = () => {
  const { capabilities } = useAuth();
  const query = useQuery({ queryKey: ["documents"], queryFn: fetchDocuments });
  const data = query.data ?? [];

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="section-title">Documents</h1>
          <p className="muted-text m-0">Manual uploads for private RAG ingestion.</p>
        </div>
        <Upload beforeUpload={() => false} showUploadList={false} disabled={!capabilities.canUploadDocuments}>
          <Button icon={<FileUp size={17} aria-hidden="true" />} disabled={!capabilities.canUploadDocuments}>
            Upload document
          </Button>
        </Upload>
      </div>
      <StateBlock loading={query.isLoading} error={query.isError} empty={data.length === 0}>
        <AppTable<WorkspaceDocument>
          dataSource={data}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Source", dataIndex: "sourceType" },
            { title: "Status", dataIndex: "status", render: (status) => <Tag color="green">{status}</Tag> },
            { title: "Access", dataIndex: "allowedRoleIds", render: (roles) => roles.join(", ") },
          ]}
        />
      </StateBlock>
    </section>
  );
};

export default DocumentsPage;

