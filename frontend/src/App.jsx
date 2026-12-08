
import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Website pages
import Home from "./pages/website/Home";
import Login from "./pages/website/Login";

// Dashboard layout
import DashboardLayout from "./layouts/DashboardLayout";

// Dashboard pages
import Tickets from "./pages/dashboard/Tickets";
import AIWorkspace from "./pages/dashboard/AIWorkspace";
import ReviewApproval from "./pages/dashboard/ReviewApproval";
import KnowledgeBase from "./pages/dashboard/KnowledgeBase";
import Analytics from "./pages/dashboard/Analytics";
import Settings from "./pages/dashboard/Settings";
import AgentActivity from "./pages/dashboard/AgentActivity";

// API helper
import { apiRequest } from "./services/api";


// ==========================================
// DASHBOARD OVERVIEW
// ==========================================

function DashboardHome() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await apiRequest("/api/analytics/");

        if (!data.summary) {
          throw new Error("Dashboard statistics were not returned.");
        }

        setSummary(data.summary);

      } catch (err) {
        console.error("Dashboard API error:", err);
        setError(err.message || "Unable to load dashboard statistics.");

      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Dashboard statistics
  const cards = [
    {
      title: "Total Tickets",
      value: summary?.total_tickets ?? 0,
      color: "text-[#073D38]",
    },
    {
      title: "Open Tickets",
      value: summary?.open_tickets ?? 0,
      color: "text-blue-600",
    },
    {
      title: "Pending Tickets",
      value: summary?.pending_tickets ?? 0,
      color: "text-orange-600",
    },
    {
      title: "Resolved Tickets",
      value: summary?.resolved_tickets ?? 0,
      color: "text-green-600",
    },
    {
      title: "AI Reviews",
      value: summary?.total_ai_reviews ?? 0,
      color: "text-purple-600",
    },
    {
      title: "Average AI Quality",
      value:
        summary?.average_quality_score != null
          ? `${Math.round(summary.average_quality_score)}%`
          : "N/A",
      color: "text-[#087C72]",
    },
  ];

  return (
    <div className="p-6 md:p-8">

      <p className="text-sm font-semibold tracking-wider text-[#087C72]">
        WORKSPACE OVERVIEW
      </p>

      <h1 className="mt-2 text-3xl font-semibold text-[#073D38]">
        Welcome to ResolveX AI
      </h1>

      <p className="mt-2 text-gray-500">
        Your intelligent customer support operations workspace.
      </p>

      {/* Loading */}
      {loading && (
        <p className="mt-8 text-gray-500">
          Loading dashboard statistics...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Dashboard statistics */}
      {!loading && !error && summary && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {cards.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">
                {item.title}
              </p>

              <h2
                className={`mt-3 text-3xl font-semibold ${item.color}`}
              >
                {item.value}
              </h2>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}


// ==========================================
// PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("resolvex_token");

  return token ? children : <Navigate to="/login" replace />;
}


// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Website */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >

          <Route index element={<DashboardHome />} />

          <Route path="tickets" element={<Tickets />} />

          <Route path="ai-workspace" element={<AIWorkspace />} />

          <Route path="knowledge" element={<KnowledgeBase />} />

          <Route path="activity" element={<AgentActivity />} />

          <Route path="review" element={<ReviewApproval />} />

          <Route path="analytics" element={<Analytics />} />

          <Route path="settings" element={<Settings />} />

        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
