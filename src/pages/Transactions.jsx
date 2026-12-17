import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Eye,
  RefreshCw,
  Search,
  Wallet,
  AlertCircle,
} from "lucide-react";

import { getTransactions } from "../services/walletService";

export default function Transactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");



  const [error, setError] = useState("");

  async function loadTransactions(showRefresh = false) {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getTransactions();

      const transactionList =
        Array.isArray(data)
          ? data
          : Array.isArray(data?.transactions)
          ? data.transactions
          : [];

      setTransactions(transactionList);
    } catch (err) {
      console.error(
        "TRANSACTIONS ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Unable to load transactions."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

 
const filteredTransactions = useMemo(() => {
  const searchText = search.trim().toLowerCase();

  const filtered = transactions.filter((transaction) => {
    const status =
      transaction?.status?.toLowerCase() || "";

    const description =
      transaction?.description ||
      transaction?.title ||
      "";

    const reference =
      transaction?.reference || "";

    const matchesFilter =
      filter === "all" || status === filter;

    const matchesSearch =
      description.toLowerCase().includes(searchText) ||
      reference.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  return filtered.sort((a, b) => {
    const dateA = new Date(
      a.createdAt || a.date || 0
    ).getTime();

    const dateB = new Date(
      b.createdAt || b.date || 0
    ).getTime();

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });
}, [transactions, filter, search, sortOrder]);

const failedCount = transactions.filter(
    (transaction) =>
      transaction?.status === "failed"
  ).length;
  const successfulCount = transactions.filter(
  (transaction) =>
    transaction?.status?.toLowerCase() === "successful"
).length;

const pendingCount = transactions.filter(
  (transaction) =>
    transaction?.status?.toLowerCase() === "pending"
).length;

  function getTransactionDescription(
    transaction
  ) {
    return (
      transaction?.description ||
      transaction?.title ||
      "Transaction"
    );
  }

  function getTransactionType(transaction) {
    return transaction?.type || "transaction";
  }

  function isDebit(transaction) {
    return (
      transaction?.direction === "debit" ||
      transaction?.type === "transfer" &&
        transaction?.direction !== "credit"
    );
  }

  function getAmount(transaction) {
    const amount = Number(
      transaction?.amount || 0
    );

    return `₦${amount.toLocaleString(
      "en-NG",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  }

  function getFormattedDate(transaction) {
    if (!transaction?.createdAt) {
      return "Date unavailable";
    }

    const date = new Date(
      transaction.createdAt
    );

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusIcon(status) {
    if (status === "successful") {
      return (
        <CheckCircle2
          size={18}
          className="text-green-500"
        />
      );
    }

    if (status === "pending") {
      return (
        <Clock3
          size={18}
          className="text-yellow-500"
        />
      );
    }

    return (
      <AlertCircle
        size={18}
        className="text-red-500"
      />
    );
  }

  function getStatusClasses(status) {
    if (status === "successful") {
      return "bg-green-50 text-green-600";
    }

    if (status === "pending") {
      return "bg-yellow-50 text-yellow-600";
    }

    return "bg-red-50 text-red-600";
  }

  function getTransactionIcon(transaction) {
    const type = getTransactionType(
      transaction
    );

    if (type === "funding") {
      return (
        <div className="w-11 h-11 rounded-full bg-blue-50 flex items-center justify-center">
          <Wallet
            size={20}
            className="text-blue-600"
          />
        </div>
      );
    }

    if (isDebit(transaction)) {
      return (
        <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center">
          <ArrowUpRight
            size={20}
            className="text-red-500"
          />
        </div>
      );
    }

    return (
      <div className="w-11 h-11 rounded-full bg-green-50 flex items-center justify-center">
        <ArrowDownLeft
          size={20}
          className="text-green-500"
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-gray-200 rounded" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 bg-gray-200 rounded-2xl" />
            <div className="h-24 bg-gray-200 rounded-2xl" />
            <div className="h-24 bg-gray-200 rounded-2xl" />
          </div>

          <div className="h-14 bg-gray-200 rounded-xl" />

          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(
              (item) => (
                <div
                  key={item}
                  className="h-20 bg-gray-200 rounded-2xl"
                />
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Transactions
          </h1>

          <p className="text-gray-500 mt-1">
            View and manage your PayFlow transactions.
          </p>
        </div>

        <button
          onClick={() => loadTransactions(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition"
        >
          <RefreshCw
            size={17}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">
            All transactions
          </p>

          <p className="text-2xl font-bold mt-2">
            {transactions.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">
            Successful
          </p>

          <p className="text-2xl font-bold text-green-600 mt-2">
            {successfulCount}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">
            Pending
          </p>

          <p className="text-2xl font-bold text-yellow-600 mt-2">
            {pendingCount}
          </p>

          {failedCount > 0 && (
            <p className="text-xs text-red-500 mt-1">
              {failedCount} failed
            </p>
          )}
        </div>
      </div>

      {/* SEARCH */}
      <div className="relative mb-5">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search transactions..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* SORT TRANSACTIONS */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <label
          htmlFor="transaction-sort"
          className="text-sm font-medium text-gray-600"
        >
          Sort by
        </label>

        <select
          id="transaction-sort"
          value={sortOrder}
          onChange={(event) =>
            setSortOrder(event.target.value)
          }
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* FILTERS */}
      <div className="flex gap-2 overflow-x-auto mb-6">
        {[
          {
            value: "all",
            label: "All",
          },
          {
            value: "successful",
            label: "Successful",
          },
          {
            value: "pending",
            label: "Pending",
          },
          {
            value: "failed",
            label: "Failed",
          },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() =>
              setFilter(item.value)
            }
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
              filter === item.value
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TRANSACTION LIST */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">
            Transaction History
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {filteredTransactions.length}{" "}
            transactions found
          </p>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <Wallet
              size={40}
              className="mx-auto text-gray-300 mb-3"
            />

            <h3 className="font-semibold text-gray-800">
              No transactions found
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredTransactions.map(
              (transaction) => {
                const debit =
                  isDebit(transaction);

                const status =
                  transaction?.status ||
                  "unknown";

                return (
                  <button
                    key={
                      transaction?._id ||
                      transaction?.id ||
                      transaction?.reference
                    }
               onClick={() =>
                  navigate(
                     `/transactions/${
                      transaction?._id ||
                       transaction?.id ||
                        transaction?.reference
                       }`
                      )
                    }

                    className="w-full text-left p-4 md:p-5 hover:bg-gray-50 transition flex items-center gap-4"
                  >
                    {getTransactionIcon(
                      transaction
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <h3 className="font-medium text-gray-900 truncate">
                          {getTransactionDescription(
                            transaction
                          )}
                        </h3>

                        <span
                          className={`font-semibold ${
                            debit
                              ? "text-red-500"
                              : "text-green-600"
                          }`}
                        >
                          {debit
                            ? "-"
                            : "+"}
                          {getAmount(
                            transaction
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-sm text-gray-500">
                          {getFormattedDate(
                            transaction
                          )}
                        </span>

                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusClasses(
                            status
                          )}`}
                        >
                          {getStatusIcon(
                            status
                          )}

                          {status}
                        </span>
                      </div>
                    </div>

                    <Eye
                      size={18}
                      className="text-gray-400 flex-shrink-0"
                    />
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>           
    </div>
  );
}
