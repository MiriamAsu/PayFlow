import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, LoaderCircle } from "lucide-react";
import api from "../services/api";

export default function VerifyEmail() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const verify = async () => {
      try {
        const response = await api.post(
          "/auth/verify-email",
          { token }
        );

        setSuccess(response.data.message);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Email verification failed. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="grid min-h-screen place-items-center bg-[#f7faf8] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-soft"
      >
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-brand-600 text-2xl font-black text-white">
          P
        </div>

        <h1 className="mb-3 text-2xl font-extrabold">
          Email Verification
        </h1>

        {loading && (
          <>
            <LoaderCircle
              size={40}
              className="mx-auto mb-4 animate-spin text-brand-600"
            />
            <p className="text-gray-500">
              Verifying your email address...
            </p>
          </>
        )}

        {success && (
          <>
            <CheckCircle
              size={48}
              className="mx-auto mb-4 text-green-600"
            />

            <p className="mb-6 text-green-600">
              {success}
            </p>

            <Link
              to="/login"
              className="block rounded-xl bg-brand-600 px-6 py-3 font-bold text-white"
            >
              Sign in to PayFlow
            </Link>
          </>
        )}

        {error && (
          <>
            <XCircle
              size={48}
              className="mx-auto mb-4 text-red-500"
            />

            <p className="mb-6 text-red-500">
              {error}
            </p>

            <Link
              to="/login"
              className="block rounded-xl bg-brand-600 px-6 py-3 font-bold text-white"
            >
              Back to Login
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
}