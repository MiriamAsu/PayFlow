
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { getTransactions } from "../services/WalletService";
import TransactionDetails from "../components/TransactionDetails";

export default function TransactionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTransaction() {
      try {
        setLoading(true);
        setError("");

        const result = await getTransactions();
        const transactions = Array.isArray(result)
          ? result
          : result?.transactions || result?.data?.transactions || [];

        const found = transactions.find(
          (item) =>
            String(item._id || item.id || item.reference) === id
        );

        if (!cancelled) {
          if (found) {
            setTransaction(found);
          } else {
            setError("Transaction not found.");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message || "Unable to load transaction details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTransaction();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 text-white">
        Loading transaction details...
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 text-white">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-blue-400"
        >
          <ArrowLeft size={18} />
          Go back
        </button>

        <p>{error || "Transaction not found."}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-2xl">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-slate-300 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <ReceiptText size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Transaction Details
            </h1>
            <p className="text-sm text-slate-400">
              View your payment information and receipt.
            </p>
          </div>
        </div>

        <TransactionDetails
          transaction={transaction}
          onClose={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
