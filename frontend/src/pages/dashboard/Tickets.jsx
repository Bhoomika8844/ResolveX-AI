
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowUpRight,
  Inbox,
} from "lucide-react";

import { apiRequest } from "../../services/api";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    subject: "",
    description: "",
  });

  async function loadTickets() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/tickets/");
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === "Open").length,
    high: tickets.filter(t => t.priority === "High").length,
    resolved: tickets.filter(t => t.status === "Resolved").length,
  }), [tickets]);

  const filteredTickets = tickets.filter(ticket => {
    const query = search.toLowerCase();

    const matchesSearch =
      ticket.ticket_number?.toLowerCase().includes(query) ||
      ticket.customer_name?.toLowerCase().includes(query) ||
      ticket.subject?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function updateForm(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function createTicket(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/tickets/", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setForm({
        customer_name: "",
        customer_email: "",
        subject: "",
        description: "",
      });

      setShowModal(false);
      setSuccess("Ticket created successfully.");
      await loadTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const priorityStyle = {
    High: "bg-red-50 text-red-700",
    Medium: "bg-amber-50 text-amber-700",
    Low: "bg-emerald-50 text-emerald-700",
  };

  const statusStyle = {
    Open: "bg-blue-50 text-blue-700",
    "In Progress": "bg-amber-50 text-amber-700",
    Resolved: "bg-emerald-50 text-emerald-700",
    Closed: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="min-h-screen bg-[#F5F7F6] p-5 md:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#087C72]">
            SUPPORT OPERATIONS / TICKETS
          </p>
          <h1 className="text-3xl font-semibold text-[#073D38]">
            Ticket Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage customer conversations and track support requests.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadTickets}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#087C72] px-5 py-3 text-sm font-medium text-white hover:bg-[#06665E]"
          >
            <Plus size={18} />
            Create Ticket
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tickets"
          value={stats.total}
          icon={<Ticket size={20} />}
          note="All submitted tickets"
        />
        <StatCard
          title="Open Tickets"
          value={stats.open}
          icon={<Inbox size={20} />}
          note="Awaiting resolution"
        />
        <StatCard
          title="High Priority"
          value={stats.high}
          icon={<AlertCircle size={20} />}
          note="Require attention"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={<CheckCircle2 size={20} />}
          note="Successfully resolved"
        />
      </div>

      {/* Ticket Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-semibold text-[#073D38]">
              Customer Support Tickets
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Tickets retrieved from your database
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search tickets..."
                className="w-full text-sm outline-none sm:w-44"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAF9] text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Ticket</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Subject</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                    Loading tickets...
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <Inbox size={30} className="mx-auto mb-3 text-gray-300" />
                    <p className="font-medium text-gray-600">
                      No tickets found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Create a ticket to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map(ticket => (
                  <tr key={ticket.id} className="hover:bg-[#F9FBFA]">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-[#087C72]">
                      {ticket.ticket_number}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                      {ticket.customer_name}
                      <p className="mt-1 text-xs text-gray-400">
                        {ticket.customer_email}
                      </p>
                    </td>

                    <td className="max-w-56 px-5 py-4 text-gray-700">
                      <p className="truncate">{ticket.subject}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyle[ticket.priority] || "bg-gray-100 text-gray-600"}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[ticket.status] || "bg-gray-100 text-gray-600"}`}>
                        {ticket.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {ticket.created_at
                        ? new Date(ticket.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="rounded-md p-2 text-gray-500 hover:bg-emerald-50 hover:text-[#087C72]"
                        title="View ticket details"
                      >
                        <ArrowUpRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#073D38]">
                  Create Support Ticket
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the customer's issue details.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createTicket} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Customer name
                </label>
                <input
                  required
                  minLength={2}
                  name="customer_name"
                  value={form.customer_name}
                  onChange={updateForm}
                  placeholder="Enter customer name"
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#087C72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Customer email
                </label>
                <input
                  required
                  type="email"
                  name="customer_email"
                  value={form.customer_email}
                  onChange={updateForm}
                  placeholder="customer@example.com"
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#087C72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Ticket subject
                </label>
                <input
                  required
                  minLength={3}
                  name="subject"
                  value={form.subject}
                  onChange={updateForm}
                  placeholder="e.g. Order delivery delayed"
                  className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#087C72]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Issue description
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  placeholder="Describe the customer's issue..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#087C72]"
                />
              </div>

              <button
                disabled={submitting}
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#087C72] py-3 font-medium text-white hover:bg-[#06665E] disabled:opacity-60"
              >
                {submitting ? "Creating..." : "Create Ticket"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-[#087C72]">
                  {selectedTicket.ticket_number}
                </p>
                <h2 className="mt-2 text-xl font-semibold text-[#073D38]">
                  {selectedTicket.subject}
                </h2>
              </div>
              <button onClick={() => setSelectedTicket(null)}>
                <X className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <Detail label="Customer" value={selectedTicket.customer_name} />
              <Detail label="Email" value={selectedTicket.customer_email} />
              <Detail label="Category" value={selectedTicket.category} />
              <Detail label="Priority" value={selectedTicket.priority} />
              <Detail label="Status" value={selectedTicket.status} />

              <div className="border-t border-gray-100 pt-4">
                <p className="mb-2 font-medium text-gray-700">Description</p>
                <p className="leading-6 text-gray-500">
                  {selectedTicket.description}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedTicket(null)}
              className="mt-6 w-full rounded-lg bg-[#073D38] py-3 text-sm font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

function StatCard({ title, value, icon, note }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-lg bg-[#E7F3E8] p-2 text-[#087C72]">
          {icon}
        </div>
      </div>
      <p className="text-3xl font-semibold text-[#073D38]">{value}</p>
      <p className="mt-2 text-xs text-gray-400">{note}</p>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-100 pb-3">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-800">{value || "—"}</span>
    </div>
  );
}
