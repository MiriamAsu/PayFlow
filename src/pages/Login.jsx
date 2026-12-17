import { motion } from "framer-motion";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const from =
    location.state?.from || "/dashboard";

  const handleChange = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
    await login(
      form.email,
      form.password
    );

    navigate(from, {
      replace: true,
    });
  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    setError(
      error.response?.data?.message ||
        "Unable to sign in. Try again."
    );
  } finally {
    setLoading(false);
  }
  };

  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Branding */}

        <div className="hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 font-black">
              P
            </div>

            <span className="text-xl font-extrabold">
              PayFlow
            </span>
          </div>

          <div className="max-w-md">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-brand-400">
              Your money. Your way.
            </p>

            <h1 className="text-5xl font-extrabold leading-tight">
              Payments made simple.
            </h1>

            <p className="mt-6 leading-7 text-white/50">
              Send money, fund your wallet and
              manage everyday payments from one
              beautiful dashboard.
            </p>
          </div>

          <p className="text-sm text-white/30">
            © 2026 PayFlow
          </p>
        </div>

        {/* Form */}

        <div className="flex items-center justify-center p-5 sm:p-8">
          <motion.div
            initial={{
              opacity: 0,
              y: 25,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.45,
            }}
            className="w-full max-w-md"
          >
            <div className="mb-8 lg:hidden">
              <div className="mb-6 flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 font-black text-white">
                  P
                </div>

                <span className="text-xl font-extrabold">
                  PayFlow
                </span>
              </div>
            </div>

            <p className="text-sm font-semibold text-brand-600">
              Welcome back
            </p>

            <h2 className="mt-2 text-3xl font-extrabold">
              Sign in to PayFlow
            </h2>

            <p className="mt-2 text-sm text-ink-500">
              Access your wallet and payments.
            </p>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600"
              >
                {error}
              </motion.div>
            )}

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    name="password"
                    type="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Link
                 to="/forgot-password"
                 className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
         >
                 Forgot password?
              </Link>
            </div>

              <motion.button
                whileHover={{
                  scale: loading ? 1 : 1.05,
                }}
                whileTap={{ scale: 0.97 }}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-4 font-bold text-white shadow-lg shadow-brand-600/20 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            </form>

            <p className="mt-7 text-center text-sm text-ink-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-brand-600"
              >
                Create one
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}