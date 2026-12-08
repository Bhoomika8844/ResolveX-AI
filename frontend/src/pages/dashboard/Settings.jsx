
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Brain,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  CalendarDays,
  Cpu,
} from "lucide-react";

import { apiRequest } from "../../services/api";

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/auth/me");

      setProfile(data);
      setFullName(data.full_name || "");
      setEmail(data.email || "");
    } catch (err) {
      setError(err.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedProfile = await apiRequest("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
        }),
      });

      setProfile(updatedProfile);
      setFullName(updatedProfile.full_name);
      setEmail(updatedProfile.email);

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw
          className="animate-spin text-[#087C72]"
          size={28}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF9] p-5 md:p-8">

      {/* Header */}
      <div>
        <p className="text-sm font-semibold tracking-wider text-[#087C72]">
          RESOLVEX AI WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#073D38]">
          Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your account and AI workspace configuration.
        </p>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-3">

        {/* Profile Settings */}
        <div className="xl:col-span-2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="rounded-lg bg-[#E8F5F2] p-3">
              <UserRound className="text-[#087C72]" size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-[#073D38]">
                Profile Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Update your personal account details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-[#087C72]"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-[#087C72]"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#087C72] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#06675F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Account Information */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="rounded-lg bg-[#E8F5F2] p-3">
              <ShieldCheck className="text-[#087C72]" size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-[#073D38]">
                Account Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your account details.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">

            <div>
              <p className="text-xs text-gray-400">Account ID</p>
              <p className="mt-1 font-medium text-gray-700">
                #{profile?.id}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">Account Status</p>
              <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                <CheckCircle size={14} />
                {profile?.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            <div>
              <p className="text-xs text-gray-400">Account Created</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-gray-700">
                <CalendarDays size={16} className="text-gray-400" />
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString("en-IN")
                  : "Not available"}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* AI Configuration */}
      <div className="mt-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="rounded-lg bg-[#E8F5F2] p-3">
            <Brain className="text-[#087C72]" size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-[#073D38]">
              AI Configuration
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Current AI workspace configuration.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-lg bg-[#F7FAF9] p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <Cpu size={17} />
              <p className="text-sm">LLM Provider</p>
            </div>
            <p className="mt-3 font-semibold text-[#073D38]">
              Ollama
            </p>
          </div>

          <div className="rounded-lg bg-[#F7FAF9] p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <Brain size={17} />
              <p className="text-sm">Active Model</p>
            </div>
            <p className="mt-3 font-semibold text-[#073D38]">
              llama3.2:1b
            </p>
          </div>

          <div className="rounded-lg bg-[#F7FAF9] p-4">
            <div className="flex items-center gap-2 text-gray-500">
              <ShieldCheck size={17} />
              <p className="text-sm">AI Workflow</p>
            </div>
            <p className="mt-3 font-semibold text-[#073D38]">
              Multi-Agent Workflow
            </p>
          </div>

        </div>

        <p className="mt-5 text-xs text-gray-400">
          These settings display the current application configuration.
          Model changes are not available from this page yet.
        </p>
      </div>

    </div>
  );
}
