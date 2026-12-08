
import { useEffect, useState } from "react";
import {
  BarChart3,
  Ticket,
  CheckCircle,
  Clock,
  Brain,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { apiRequest } from "../../services/api";

const COLORS = ["#087C72", "#F59E0B", "#EF4444", "#64748B"];

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className="rounded-lg bg-[#E8F5F2] p-2">
          <Icon size={20} className="text-[#087C72]" />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-semibold text-[#073D38]">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/analytics/");
      setAnalytics(data);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-[#087C72]" size={28} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <p className="font-medium">{error}</p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="mt-4 rounded-lg bg-[#087C72] px-4 py-2 text-sm text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = analytics?.summary || {};

  const statusData = Object.entries(
    analytics?.ticket_status || {}
  ).map(([name, value]) => ({ name, value }));

  const priorityData = Object.entries(
    analytics?.priority_distribution || {}
  ).map(([name, value]) => ({ name, value }));

  const qualityData = Object.entries(
    analytics?.quality_decisions || {}
  ).map(([name, value]) => ({ name, value }));

  const trendData = (analytics?.ticket_trend || []).map((item) => ({
    ...item,
    date: new Date(item.date + "T00:00:00").toLocaleDateString(
      "en-IN",
      { day: "numeric", month: "short" }
    ),
  }));

  return (
    <div className="min-h-screen bg-[#F7FAF9] p-5 md:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#087C72]">
            RESOLVEX AI WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#073D38]">
            Analytics
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor support operations and AI performance.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tickets"
          value={summary.total_tickets ?? 0}
          description="Tickets created by you"
          icon={Ticket}
        />

        <StatCard
          title="Resolved Tickets"
          value={summary.resolved_tickets ?? 0}
          description={`${summary.resolution_rate ?? 0}% resolution rate`}
          icon={CheckCircle}
        />

        <StatCard
          title="Open Tickets"
          value={summary.open_tickets ?? 0}
          description="Currently open"
          icon={Clock}
        />

        <StatCard
          title="AI Quality Score"
          value={`${summary.average_quality_score ?? 0}%`}
          description={`${summary.total_ai_reviews ?? 0} AI reviews`}
          icon={Brain}
        />
      </div>

      {/* Ticket trend */}
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <BarChart3 className="text-[#087C72]" size={20} />
            <h2 className="font-semibold text-[#073D38]">
              Ticket Activity
            </h2>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="tickets"
                  name="Tickets"
                  fill="#087C72"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ticket status */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#073D38]">
            Ticket Status Distribution
          </h2>

          {statusData.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={90}
                    label
                  >
                    {statusData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-20 text-center text-sm text-gray-400">
              No ticket status data available.
            </p>
          )}
        </div>
      </div>

      {/* Priority and AI performance */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-6 font-semibold text-[#073D38]">
            Priority Distribution
          </h2>

          {priorityData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    name="Tickets"
                    fill="#D99A38"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-gray-400">
              No priority data available.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-6 font-semibold text-[#073D38]">
            AI Quality Decisions
          </h2>

          {qualityData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={qualityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={85}
                    label
                  >
                    {qualityData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-gray-400">
              No AI review data available.
            </p>
          )}
        </div>
      </div>

      {/* Additional information */}
      <div className="mt-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-[#073D38]">
          Review Overview
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {Object.entries(analytics?.review_status || {}).map(
            ([status, count]) => (
              <div
                key={status}
                className="rounded-lg bg-[#F7FAF9] p-4"
              >
                <p className="text-sm text-gray-500">{status}</p>
                <p className="mt-2 text-2xl font-semibold text-[#073D38]">
                  {count}
                </p>
              </div>
            )
          )}

          {Object.keys(analytics?.review_status || {}).length === 0 && (
            <p className="text-sm text-gray-400">
              No review records available.
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
