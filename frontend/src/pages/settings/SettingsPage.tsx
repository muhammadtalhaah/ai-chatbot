import { Card, Select, Switch } from "antd";
import { MODEL_OPTIONS } from "@/config";

const SettingsPage = () => {
  return (
    <section className="grid max-w-3xl gap-4">
      <div>
        <h1 className="section-title">Settings</h1>
        <p className="muted-text m-0">Model preferences and future memory controls.</p>
      </div>
      <Card title="Model preferences">
        <div className="grid gap-4">
          <label className="grid gap-2">
            Default model
            <Select options={MODEL_OPTIONS} defaultValue="auto" />
          </label>
          <label className="flex items-center gap-3">
            <Switch />
            Enable editable long-term memory when it is implemented
          </label>
        </div>
      </Card>
    </section>
  );
};

export default SettingsPage;

