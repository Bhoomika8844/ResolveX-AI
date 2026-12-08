
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Bot,
  BookOpen,
  Activity,
  ClipboardCheck,
  BarChart3,
  Settings,
  LogOut,
  Headset,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { name: "Overview", path: "/app", icon: LayoutDashboard },
  { name: "Tickets", path: "/app/tickets", icon: Ticket },
  { name: "AI Workspace", path: "/app/ai-workspace", icon: Bot },
  { name: "Knowledge Base", path: "/app/knowledge", icon: BookOpen },
  { name: "Agent Activity", path: "/app/activity", icon: Activity },
  { name: "Review & Approval", path: "/app/review", icon: ClipboardCheck },
  { name: "Analytics", path: "/app/analytics", icon: BarChart3 },
  { name: "Settings", path: "/app/settings", icon: Settings },
];

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("resolvex_token");
    navigate("/login");
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-[#073D38] text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#B9EBD3] p-2 text-[#073D38]">
            <Headset size={22} />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-wide">ResolveX</h1>
            <p className="text-[10px] tracking-[2px] text-emerald-200">
              INTELLIGENCE IN EVERY INTERACTION
            </p>
          </div>
        </div>

        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <X />
        </button>
      </div>

      <div className="px-5 pb-3 pt-7 text-[10px] font-semibold tracking-[2px] text-emerald-200/70">
        WORKSPACE
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/app"}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-[#B9EBD3] font-semibold text-[#073D38]"
                  : "text-emerald-50/80 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-emerald-50 hover:bg-white/10"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7F6]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="text-gray-600 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <p className="text-sm font-medium text-gray-500">
              ResolveX AI / Workspace
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#073D38]">
                Support Workspace
              </p>
              <p className="text-xs text-gray-400">AI Operations</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B9EBD3] font-semibold text-[#073D38]">
              RX
            </div>
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
