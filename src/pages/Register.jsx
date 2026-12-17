import { motion } from "framer-motion";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
} from "lucide-react";
import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const passwordChecks = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /[0-9]/.test(form.password),
  };

  const passwordScore = Object.values(passwordChecks).filter(Boolean).length;

  const passwordStrength =
    passwordScore <= 1
      ? "Weak"
      : passwordScore <= 3
        ? "Medium"
        : "Strong";

  const handleChange = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match. Please try again.");
      return;
    }

    // Check password strength
    if (!passwordChecks.length) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!passwordChecks.uppercase) {
      setError("Password must contain an uppercase letter.");
      return;
    }

    if (!passwordChecks.lowercase) {
      setError("Password must contain a lowercase letter.");
      return;
    }

    if (!passwordChecks.number) {
      setError("Password must contain at least one number.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registrationData } = form;

      const response = await register(registrationData);

      setSuccess(
        response.message ||
        "Registration successful! Please check your email to verify your account."
      );

      setRegisteredEmail(registrationData.email);

      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Registration error:", error);

      setError(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  const handleResendVerification = async () => {
    const emailToUse = registeredEmail || form.email;

    if (!emailToUse) return;

    setResending(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        "/auth/resend-verification",
        {
          email: emailToUse,
        }
      );

      setSuccess(
        response.data.message ||
        "If your account exists and is not verified, a new verification email will be sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to resend verification email. Please try again."
      );
    } finally {
      setResending(false);
    }
  };
  const fields = [
    {
      name: "name",
      label: "Full name",
      type: "text",
      placeholder: "Sapphire",
      icon: User,
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "@example.com",
      icon: Mail,
    },
    {
      name: "phone",
      label: "Phone number",
      type: "tel",
      placeholder: "+234",
      icon: Phone,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      placeholder: "Create a password",
      icon: LockKeyhole,
    },
    {
      name: "confirmPassword",
      label: "Confirm password",
      type: "password",
      placeholder: "Enter your password again",
      icon: LockKeyhole,
    },
  ];

  return (
    <div className="payflow-animated-background relative min-h-screen overflow-hidden px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center">
        <motion.div
          initial={{
            opacity: 0,
            y: 25,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="w-full"
        >
          <div className="mb-8 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 font-black text-white">
              P
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Create your PayFlow account
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Join PayFlow and enjoy simple, secure payments.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl bg-green-50 p-3 text-sm text-green-600">
              {success}
            </div>
          )}
          {(registeredEmail || (form.email && error)) && (
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="mt-3 text-sm font-semibold text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resending
                ? "Sending verification email..."
                : "Resend verification email"}
            </button>
          )}
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="rounded-4xl border border-white/40 bg-white/65 p-5 shadow-2xl backdrop-blur-2xl sm:p-7"
          >
            <div className="space-y-4">
              {fields.map((field, index) => {
                const Icon = field.icon;

                return (
                  <motion.div
                    key={field.name}
                    initial={{
                      opacity: 0,
                      x: -15,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay: index * 0.07,
                    }}
                  >
                    <label className="mb-2 block text-sm font-semibold">
                      {field.label}
                    </label>

                    <div className="relative">
                      <Icon
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        required
                        name={field.name}
                        autoComplete={
                          field.name === "password" ||
                            field.name === "confirmPassword"
                            ? "new-password"
                            : field.name === "email"
                              ? "off"
                              : field.name === "name"
                                ? "name"
                                : "tel"
                        }
                        type={
                          field.name === "password"
                            ? showPassword
                              ? "text"
                              : "password"
                            : field.name === "confirmPassword"
                              ? showConfirmPassword
                                ? "text"
                                : "password"
                              : field.type
                        }
                        value={form[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-12 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
                      />
                      {(field.name === "password" ||
                        field.name === "confirmPassword") && (
                          <button
                            type="button"
                            onClick={() => {
                              if (field.name === "password") {
                                setShowPassword((prev) => !prev);
                              } else {
                                setShowConfirmPassword((prev) => !prev);
                              }
                            }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-600"
                            aria-label="Toggle password visibility"
                          >
                            {(field.name === "password"
                              ? showPassword
                              : showConfirmPassword) ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        )}
                      {field.name === "confirmPassword" &&
                        form.confirmPassword.length > 0 && (
                          <p
                            className={`mt-2 text-xs ${form.password === form.confirmPassword
                              ? "text-green-600"
                              : "text-red-500"
                              }`}
                          >
                            {form.password === form.confirmPassword
                              ? "✓ Passwords match"
                              : "✗ Passwords do not match"}
                          </p>
                        )}
                      {field.name === "password" && (
                        <div className="mt-3 space-y-1 text-xs">
                          <p className={passwordChecks.length ? "text-green-600" : "text-gray-400"}>
                            ✓ At least 8 characters
                          </p>

                          <p className={passwordChecks.uppercase ? "text-green-600" : "text-gray-400"}>
                            ✓ One uppercase letter
                          </p>

                          <p className={passwordChecks.lowercase ? "text-green-600" : "text-gray-400"}>
                            ✓ One lowercase letter
                          </p>

                          <p className={passwordChecks.number ? "text-green-600" : "text-gray-400"}>
                            ✓ One number
                          </p>
                        </div>
                      )}

                      {field.name === "password" && form.password.length > 0 && (
                        <div className="mt-3">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="text-gray-500">
                              Password strength
                            </span>

                            <span
                              className={
                                passwordStrength === "Strong"
                                  ? "text-green-600"
                                  : passwordStrength === "Medium"
                                    ? "text-yellow-600"
                                    : "text-red-500"
                              }
                            >
                              {passwordStrength}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${passwordStrength === "Strong"
                                ? "w-full bg-green-500"
                                : passwordStrength === "Medium"
                                  ? "w-2/3 bg-yellow-500"
                                  : "w-1/3 bg-red-500"
                                }`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.button
              type="submit"
              whileHover={{
                scale: loading ? 1 : 1.05,
              }}
              whileTap={{
                scale: 0.97,
              }}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>

            <p className="mt-6 text-center text-sm text-ink-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-brand-600"
              >
                Sign in
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}