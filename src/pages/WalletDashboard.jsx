import {
  Bell,
  RefreshCw,
  Send,
} from "lucide-react";

import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import BalanceCard from "../components/BalanceCard";
import QuickActions from "../components/QuickActions";
import TransactionItem from "../components/TransactionItem";
import SendMoneyModal from "../components/SendMoneyModal";
import FundWalletModal from "../components/FundWalletModal";
import Toast from "../components/Toast";
import Skeleton from "../components/Skeleton";
import PaymentModal from "../components/PaymentModal";

import {
  getWallet,
  getTransactions,
} from "../services/walletService";

export default function WalletDashboard() {
  const { user } = useAuth();

  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const [balance, setBalance] =
    useState(0);

  const [transactions, setTransactions] =
    useState([]);
    

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [showBalance, setShowBalance] =
    useState(true);

  const [sendOpen, setSendOpen] =
    useState(false);

  const [paymentType, setPaymentType] = useState(null);

  const [fundOpen, setFundOpen] =
    useState(false);

  const [toast, setToast] =
    useState(null);

  /*
   * Load wallet + transactions
   */
  const loadDashboard = useCallback(
    async ({
      showLoader = false,
    } = {}) => {
      try {
        if (showLoader) {
          setLoading(true);
        }

        setError("");

        const [
          walletData,
          transactionData,
        ] = await Promise.all([
          getWallet(),
          getTransactions(),
        ]);

        setBalance(
          Number(walletData?.balance || 0)
        );

        /*
         * Different API implementations may return:
         *
         * [...]
         *
         * or
         *
         * { transactions: [...] }
         */
        const transactionList =
          Array.isArray(transactionData)
            ? transactionData
            : Array.isArray(
                  transactionData?.transactions
                )
              ? transactionData.transactions
              : [];

        setTransactions(
          transactionList
        );
      } catch (requestError) {
        console.error(
          "DASHBOARD LOAD ERROR:",
          requestError
        );

        setError(
          requestError?.response?.data
            ?.message ||
            "Unable to load your wallet."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  /*
   * Initial dashboard load
   */
  useEffect(() => {
    loadDashboard({
      showLoader: true,
    });
  }, [loadDashboard]);

  /*
   * Open Send Money from ?send=true
   */
  useEffect(() => {
    if (
      searchParams.get("send") ===
      "true"
    ) {
      setSendOpen(true);

      /*
       * Remove the query parameter
       * after opening the modal.
       */
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [
    searchParams,
    navigate,
  ]);

  /*
   * Manual refresh
   */
  const handleRefresh = async () => {
    setRefreshing(true);

    await loadDashboard();
  };

  /*
   * Toast helper
   */
  const showToast = (
    message,
    type = "success"
  ) => {
    setToast({
      message,
      type,
    });

    window.setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  /*
   * Calculate successful income
   */
  const totalIncome =
    transactions
      .filter(
        (transaction) =>
          transaction.status ===
            "successful" &&
          (
            transaction.direction ===
              "credit" ||
            transaction.type ===
              "funding"
          )
      )
      .reduce(
        (total, transaction) =>
          total +
          Number(
            transaction.amount || 0
          ),
        0
      );

  /*
   * Calculate successful spending
   */
  const totalSpent =
    transactions
      .filter(
        (transaction) =>
          transaction.status ===
            "successful" &&
          transaction.direction ===
            "debit"
      )
      .reduce(
        (total, transaction) =>
          total +
          Number(
            transaction.amount || 0
          ),
        0
      );

  /*
   * Most recent transactions
   */
  const recentTransactions =
    [...transactions]
      .sort(
        (a, b) =>
          new Date(
            b.createdAt || 0
          ) -
          new Date(
            a.createdAt || 0
          )
      )
      .slice(0, 5);

  /*
   * Loading state
   */
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-2 h-8 w-40" />
          </div>

          <Skeleton className="h-10 w-10 rounded-full" />
        </div>

        <Skeleton className="h-48 rounded-3xl" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map(
            (item) => (
              <Skeleton
                key={item}
                className="h-24 rounded-2xl"
              />
            )
          )}
        </div>

        <Skeleton className="h-48 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() =>
            setToast(null)
          }
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-500">
            Welcome back 👋
          </p>

          <h1 className="mt-1 text-2xl font-extrabold text-gray-900">
            {user?.name || "User"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-gray-600 shadow-sm ring-1 ring-gray-100 transition hover:bg-gray-50 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              size={18}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />
          </button>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-gray-600 shadow-sm ring-1 ring-gray-100"
          >
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-600">
          <span>{error}</span>

          <button
            type="button"
            onClick={() =>
              loadDashboard()
            }
            className="font-extrabold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Balance */}
      <BalanceCard
        balance={balance}
        income={totalIncome}
        spending={totalSpent}
        showBalance={showBalance}
        onToggleBalance={() =>
          setShowBalance(
            (current) => !current
          )
        }
      />

      {/* Quick actions */}
      <QuickActions
        onSend={() => setSendOpen(true)}
        onFund={() => setFundOpen(true)}
        onBills={() => setPaymentType("bills")}
        onAirtime={() => setPaymentType("airtime")}
      />

      {/* Rewards */}
      <motion.div
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-xl shadow-brand-600/20"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white/70">
              PayFlow Rewards
            </p>

            <h2 className="mt-1 text-xl font-extrabold">
              Get rewarded when you pay.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
              Earn cashback and unlock exclusive
              rewards from everyday payments.
            </p>

            <button
              type="button"
              onClick={() =>
                showToast(
                  "Rewards are coming soon."
                )
              }
              className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-brand-700 transition hover:scale-105"
            >
              Explore Rewards
            </button>
          </div>

          <div className="hidden h-20 w-20 shrink-0 place-items-center rounded-3xl bg-white/10 sm:grid">
            <span className="text-4xl">
              ✨
            </span>
          </div>
        </div>
      </motion.div>

      {/* Recent transactions */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-gray-900">
            Recent Transactions
          </h2>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/transactions"
              )
            }
            className="text-sm font-bold text-brand-600"
          >
            See all
          </button>
        </div>

        {recentTransactions.length ===
        0 ? (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gray-50 text-gray-400">
              <Send size={22} />
            </div>

            <h3 className="mt-4 font-extrabold text-gray-900">
              No transactions yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Fund your wallet or send money to
              see your activity here.
            </p>
          </div>       
        ) : (
          <div className="space-y-3">
           
       
{recentTransactions.map((transaction, index) => (
  <TransactionItem
    key={
      transaction._id ||
      transaction.id ||
      transaction.reference ||
      index
    }
    transaction={transaction}
    onClick={() =>
      navigate(
        `/transactions/${
          transaction._id ||
          transaction.id ||
          transaction.reference
        }`
      )
    }
  />
))}
          </div>
        )}
      </div>

      {/* Send modal */}
      <SendMoneyModal
        open={sendOpen}
        onClose={() =>
          setSendOpen(false)
        }
        onSuccess={async (message) => {
          showToast(
            message ||
              "Money sent successfully."
          );

          setSendOpen(false);

          await loadDashboard();
        }}
      />

      {/* Fund modal */}
      <FundWalletModal
        open={fundOpen}
        onClose={() =>
          setFundOpen(false)
        }
        onSuccess={async (message) => {
          showToast(
              "Wallet funded successfully."
          );

          setFundOpen(false);

          /*
           * IMPORTANT:
           * Immediately reload wallet balance
           * and transactions after funding.
           */
          await loadDashboard();
        }}
        
      />

{/* Airtime and Bills payment modal */}
<PaymentModal
  open={paymentType !== null}
  type={paymentType}
  onClose={() => setPaymentType(null)}
  onSuccess={async (message) => {
    setPaymentType(null);
    showToast(message || "Demo payment successful.");
    await loadDashboard();
  }}
/>


    </div>
  );
}