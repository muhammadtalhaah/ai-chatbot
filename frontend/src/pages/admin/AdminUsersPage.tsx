import { useQuery } from "@tanstack/react-query";
import { Select, Tag } from "antd";
import { AppTable, StateBlock } from "@/components/shared";
import { mockUsers } from "@/services";
import type { Role, User } from "@/types";

const fetchUsers = async () => mockUsers;
const roleOptions: { label: string; value: Role }[] = [
  { label: "Basic", value: "basic_user" },
  { label: "Power", value: "power_user" },
  { label: "Admin", value: "admin" },
];

const AdminUsersPage = () => {
  const query = useQuery({ queryKey: ["admin-users"], queryFn: fetchUsers });
  const data = query.data ?? [];

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="section-title">Users</h1>
        <p className="muted-text m-0">Role assignment scaffold for RBAC workflows.</p>
      </div>
      <StateBlock loading={query.isLoading} error={query.isError} empty={data.length === 0}>
        <AppTable<User>
          dataSource={data}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: "Name", dataIndex: "name" },
            { title: "Email", dataIndex: "email" },
            {
              title: "Role",
              dataIndex: "role",
              render: (role: Role) => <Tag color={role === "admin" ? "blue" : "green"}>{role}</Tag>,
            },
            {
              title: "Assign role",
              render: (_, record) => (
                <Select aria-label={`Role for ${record.email}`} options={roleOptions} value={record.role} />
              ),
            },
          ]}
        />
      </StateBlock>
    </section>
  );
};

export default AdminUsersPage;

