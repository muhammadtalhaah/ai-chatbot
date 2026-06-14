import { Link, Outlet, useLocation } from "react-router-dom";
import { Button, Layout, Menu, Tag } from "antd";
import {
  BarChart3,
  Bot,
  Bug,
  FileText,
  MessageSquare,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { PERMISSIONS, ROUTE_PATHS, hasPermission } from "@/config";
import { useAuth } from "@/context";

const DashboardLayout = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const items = [
    { key: ROUTE_PATHS.CHAT, icon: <Bot size={17} />, label: <Link to={ROUTE_PATHS.CHAT}>Chat</Link> },
    {
      key: ROUTE_PATHS.CONVERSATIONS,
      icon: <MessageSquare size={17} />,
      label: <Link to={ROUTE_PATHS.CONVERSATIONS}>Conversations</Link>,
    },
    {
      key: ROUTE_PATHS.DOCUMENTS,
      icon: <FileText size={17} />,
      label: <Link to={ROUTE_PATHS.DOCUMENTS}>Documents</Link>,
    },
    ...(hasPermission(user?.role, PERMISSIONS.MANAGE_USERS)
      ? [
          {
            key: ROUTE_PATHS.ADMIN_USERS,
            icon: <Users size={17} />,
            label: <Link to={ROUTE_PATHS.ADMIN_USERS}>Users</Link>,
          },
          {
            key: ROUTE_PATHS.ADMIN_QUOTAS,
            icon: <Shield size={17} />,
            label: <Link to={ROUTE_PATHS.ADMIN_QUOTAS}>Quotas</Link>,
          },
          {
            key: ROUTE_PATHS.ADMIN_USAGE,
            icon: <BarChart3 size={17} />,
            label: <Link to={ROUTE_PATHS.ADMIN_USAGE}>Usage</Link>,
          },
          {
            key: ROUTE_PATHS.ADMIN_DEBUG,
            icon: <Bug size={17} />,
            label: <Link to={ROUTE_PATHS.ADMIN_DEBUG}>Debug</Link>,
          },
        ]
      : []),
    {
      key: ROUTE_PATHS.SETTINGS,
      icon: <Settings size={17} />,
      label: <Link to={ROUTE_PATHS.SETTINGS}>Settings</Link>,
    },
  ];

  return (
    <Layout className="workspace-page">
      <Layout.Sider breakpoint="lg" collapsedWidth="0" theme="light" width={248}>
        <div className="px-4 py-5">
          <div className="text-lg font-bold text-[#172033]">AI Workspace</div>
          <div className="mt-2 flex items-center gap-2">
            <Tag color={user?.role === "admin" ? "blue" : "green"}>{user?.role}</Tag>
          </div>
        </div>
        <Menu mode="inline" selectedKeys={[location.pathname]} items={items} />
      </Layout.Sider>
      <Layout>
        <Layout.Header className="flex items-center justify-between border-b border-[#e5e9f0] bg-white px-6">
          <span className="font-medium text-[#172033]">{user?.email}</span>
          <Button onClick={logout}>Sign out</Button>
        </Layout.Header>
        <Layout.Content className="workspace-content">
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
};

export default DashboardLayout;

