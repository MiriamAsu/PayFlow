import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";

export default function TransactionItem({
  transaction,
  onClick,
}) {
  if (!transaction) {
    return null;
  }

  const {
    type,
    direction,
    amount,
    description,
    status,
    createdAt,
    reference,
  } = transaction;

  const numericAmount = Number(amount || 0);

  /*
   * A credit means money came INTO the wallet.
   * A debit means money LEFT the wallet.
   */
  const isCredit =
    direction === "credit" ||
    type === "funding";

  const formattedAmount =
    `₦${numericAmount.toLocaleString(
      "en-NG",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }
    )}`;

  /*
   * Transaction icon
   */
  const Icon =
    type === "funding"
      ? Wallet
      : isCredit
        ? ArrowDownLeft
        : ArrowUpRight;

  /*
   * Display date/time.
   */
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleString(
        "en-NG",
        {
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        }
      )
    : "";

  /*
   * Status styling.
   */
  const statusClasses =
    status === "successful"
      ? "bg-green-50 text-green-600"
      : status === "pending"
        ? "bg-amber-50 text-amber-600"
        : status === "failed" ||
            status === "reversed"
          ? "bg-red-50 text-red-600"
          : "bg-gray-100 text-gray-600";

  return (
    <motion.div
  role="button"
  tabIndex={0}
  onClick={onClick}
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.();
    }
  }}
  aria-label={`View details for ${
    description || type || "transaction"
  }`}
  initial={{
    opacity: 0,
    y: 10,
  }}
  animate={{
    opacity: 1,
    y: 0,
  }}
  whileHover={{
    y: -2,
  }}
  className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
>
      {/* Left */}
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
            isCredit
              ? "bg-green-50 text-green-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-gray-900">
            {description ||
              (type === "funding"
                ? "Wallet funding"
                : type || "Transaction")}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            {formattedDate && (
              <span className="text-xs text-gray-400">
                {formattedDate}
              </span>
            )}

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${statusClasses}`}
            >
              {status || "unknown"}
            </span>
          </div>

          {reference && (
            <p className="mt-1 truncate text-[10px] text-gray-300">
              {reference}
            </p>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="shrink-0 text-right">
        <p
          className={`text-sm font-extrabold ${
            isCredit
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          {isCredit ? "+" : "-"}
          {formattedAmount}
        </p>

        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
          {type === "funding" ? (
            <>
              <Wallet size={11} />
              Funding
            </>
          ) : (
            <>
              <CreditCard size={11} />
              {type || "Payment"}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}