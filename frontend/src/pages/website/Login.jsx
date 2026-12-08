
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (isSignup && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      if (isSignup) {
        await apiRequest("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            full_name: form.full_name,
            email: form.email,
            password: form.password,
          }),
        });
      }

      const loginData = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
      });

      localStorage.setItem(
        "resolvex_token",
        loginData.access_token
      );

      navigate("/app");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7F5]">
      <nav className="flex h-20 items-center justify-between border-b border-gray-100 bg-white px-6 md:px-16">
        <Link to="/" className="text-2xl font-bold tracking-tight text-[#073D38]">
          ResolveX<span className="text-[#087C72]">.</span>
        </Link>

        <Link to="/" className="text-sm font-medium text-gray-600 hover:text-[#087C72]">
          Back to website
        </Link>
      </nav>

      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:px-16">
        <div className="hidden lg:block">
          <p className="text-sm font-semibold tracking-[3px] text-[#087C72]">
            INTELLIGENCE IN EVERY INTERACTION
          </p>

          <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-tight text-[#073D38]">
            Customer support, made intelligent.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-gray-500">
            Bring your support operations, AI agents and customer
            conversations together in one intelligent workspace.
          </p>

          <div className="mt-10 rounded-2xl bg-[#073D38] p-8 text-white">
            <p className="text-xl font-medium">
              One workspace. Multiple intelligent agents.
            </p>
            <p className="mt-3 leading-7 text-emerald-100">
              Classify requests, retrieve knowledge, generate responses
              and escalate complex cases with human oversight.
            </p>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md rounded-2xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-widest text-[#087C72]">
              RESOLVEX AI WORKSPACE
            </p>

            <h2 className="mt-3 text-3xl font-semibold text-[#073D38]">
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {isSignup
                ? "Register to start using your intelligent support workspace."
                : "Sign in to access your ResolveX AI workspace."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#087C72] focus:ring-2 focus:ring-[#087C72]/10"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#087C72] focus:ring-2 focus:ring-[#087C72]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#087C72] focus:ring-2 focus:ring-[#087C72]/10"
              />
            </div>

            {isSignup && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Confirm password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Confirm your password"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none transition focus:border-[#087C72] focus:ring-2 focus:ring-[#087C72]/10"
                />
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#073D38] px-5 py-3.5 font-semibold text-white transition hover:bg-[#087C72] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <div className="mt-7 border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-500">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setError("");
                  setForm({
                    full_name: "",
                    email: "",
                    password: "",
                    confirmPassword: "",
                  });
                }}
                className="ml-2 font-semibold text-[#087C72] hover:underline"
              >
                {isSignup ? "Sign in" : "Sign up"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
