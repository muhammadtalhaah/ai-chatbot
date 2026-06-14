import { Empty, Result, Skeleton } from "antd";
import type { ReactNode } from "react";

interface StateBlockProps {
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  emptyText?: string;
  children: ReactNode;
}

const StateBlock = ({
  loading = false,
  error = false,
  empty = false,
  emptyText = "No records found",
  children,
}: StateBlockProps) => {
  if (loading) return <Skeleton active paragraph={{ rows: 4 }} />;
  if (error) return <Result status="warning" title="Unable to load this section" />;
  if (empty) return <Empty description={emptyText} />;
  return <>{children}</>;
};

export default StateBlock;

