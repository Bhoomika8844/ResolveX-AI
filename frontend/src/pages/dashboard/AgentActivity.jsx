
import { useEffect, useState } from "react";
import {
  Activity,
  Bot,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Loader2,
  Calendar,
} from "lucide-react";

import { apiRequest } from "../../services/api";

export default function AgentActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/agent-activity/");

      setActivities(data.activities || []);
    } catch (err) {
      setError(err.message || "Unable to load agent activity.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const completedCount = activities.filter(
    (item) => item.status === "Completed"
  ).length;

  const failedCount = activities.filter(
    (item) => item.status === "Failed"
  ).length;

  const totalDuration = activities.reduce(
    (total, item) => total + (item.duration_ms || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString();
  };

  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Failed") {
      return "bg-red-50 text-red-700";
    }

    return "bg-yellow-50 text-yellow-700";
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] p-6 md:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#087C72]">
            RESOLVEX AI WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#073D38]">
            Agent Activity
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor your AI agents and their execution history.
          </p>
        </div>

        <button
          onClick={fetchActivities}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#087C72] px-5 py-3 text-sm font-medium text-white hover:bg-[#06665E] disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh Activity
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Executions"
          value={activities.length}
          icon={<Activity size={21} />}
        />

        <SummaryCard
          title="Completed"
          value={completedCount}
          icon={<CheckCircle size={21} />}
        />

        <SummaryCard
          title="Failed"
          value={failedCount}
          icon={<XCircle size={21} />}
        />

        <SummaryCard
          title="Total Execution Time"
          value={`${(totalDuration / 1000).toFixed(2)}s`}
          icon={<Clock size={21} />}
        />

      </div>

      {/* Activity History */}
      <div className="mt-8 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 p-6">
          <div className="flex items-center gap-3">
            <Bot className="text-[#087C72]" size={22} />

            <div>
              <h2 className="text-lg font-semibold text-[#073D38]">
                Agent Execution History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Recent executions of your AI agents.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-gray-500">
            <Loader2 className="animate-spin" size={20} />
            Loading agent activity...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={fetchActivities}
              className="mt-4 rounded-lg bg-[#087C72] px-5 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : activities.length === 0 ? (
          <div className="p-12 text-center">
            <Activity
              size={42}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-[#073D38]">
              No agent activity yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Run an AI workflow from the AI Workspace to generate
              agent activity records.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">

            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col gap-4 p-6 transition hover:bg-gray-50 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">

                  <div className="rounded-lg bg-[#E8F5F2] p-3 text-[#087C72]">
                    <Bot size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#073D38]">
                      {activity.agent_name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {activity.output_summary || "No output summary available"}
                    </p>

                    {activity.input_summary && (
                      <p className="mt-2 text-xs text-gray-400">
                        Input: {activity.input_summary}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        {formatDate(activity.created_at)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {activity.duration_ms != null
                          ? `${activity.duration_ms} ms`
                          : "Duration unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="md:text-right">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(activity.status)}`}
                  >
                    {activity.status}
                  </span>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <div className="rounded-lg bg-[#E8F5F2] p-2 text-[#087C72]">
          {icon}
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-semibold text-[#073D38]">
        {value}
      </h2>
    </div>
  );
}
