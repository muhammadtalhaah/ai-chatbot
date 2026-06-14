import { Button, Card, Segmented } from "antd";
import { LogIn } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "@/config";
import { useAuth } from "@/context";
import type { Role } from "@/types";

const roleOptions = [
  { label: "Basic", value: "basic_user" },
  { label: "Power", value: "power_user" },
  { label: "Admin", value: "admin" },
];

const LoginPage = () => {
  const [role, setRole] = useState<Role>("admin");
  const { loginAs } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    loginAs(role);
    navigate(ROUTE_PATHS.CHAT);
  };

  return (
    <Card>
      <div className="grid gap-4">
        <div>
          <h1 className="section-title">AI Workspace</h1>
          <p className="muted-text m-0">Use a dev role to enter the runnable skeleton.</p>
        </div>
        <Segmented
          aria-label="Dev role"
          options={roleOptions}
          value={role}
          onChange={(value) => setRole(value as Role)}
        />
        <Button
          type="primary"
          icon={<LogIn size={17} aria-hidden="true" />}
          onClick={handleLogin}
          block
        >
          Continue
        </Button>
      </div>
    </Card>
  );
};

export default LoginPage;

