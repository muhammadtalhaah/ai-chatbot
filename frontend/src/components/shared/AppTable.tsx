import { Table, type TableProps } from "antd";

const AppTable = <TRecord extends object>(props: TableProps<TRecord>) => {
  return <Table<TRecord> rowKey="id" {...props} />;
};

export default AppTable;

