import { useQuery } from "@tanstack/react-query";
import { Statistic } from "antd";
import { mockUsage } from "@/services";

const fetchUsage = async () => mockUsage;

const AdminUsagePage = () => {
  const query = useQuery({ queryKey: ["admin-usage"], queryFn: fetchUsage });
  const usage = query.data ?? mockUsage;

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="section-title">Usage</h1>
        <p className="muted-text m-0">Cost, token, and request analytics scaffold.</p>
      </div>
      <div className="grid gap-4 md_tablet:grid-cols-4">
        <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
          <Statistic title="Requests" value={usage.requestCount} loading={query.isLoading} />
        </div>
        <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
          <Statistic title="Input tokens" value={usage.inputTokens} loading={query.isLoading} />
        </div>
        <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
          <Statistic title="Output tokens" value={usage.outputTokens} loading={query.isLoading} />
        </div>
        <div className="rounded-md border border-[#e5e9f0] bg-white p-4">
          <Statistic title="Cost" value={usage.costUsd} prefix="$" precision={2} loading={query.isLoading} />
        </div>
      </div>
    </section>
  );
};

export default AdminUsagePage;

