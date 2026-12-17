
import { useState } from "react";
import jsPDF from "jspdf";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  ReceiptText,
  XCircle,
} from "lucide-react";

export default function TransactionDetails({
  transaction,
  onClose,
}) {
  const [copied, setCopied] = useState(false);

function downloadReceipt() {
  const pdf = new jsPDF();

  const amount = Number(transaction?.amount ?? 0);

  const isCredit =
    transaction?.direction === "credit" ||
    transaction?.type === "funding" ||
    transaction?.type === "deposit";

  const status = String(
    transaction?.status || "unknown"
  ).toUpperCase();

  const description =
    transaction?.description ||
    transaction?.type ||
    "Transaction";

  const reference =
    transaction?.reference ||
    transaction?._id ||
    transaction?.id ||
    "N/A";

  const dateValue =
    transaction?.createdAt ||
    transaction?.date ||
    transaction?.timestamp;

  const formattedDate = dateValue
    ? new Date(dateValue).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date unavailable";

  const formattedAmount =
    `NGN ${amount.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // PayFlow heading
  pdf.setFillColor(37, 99, 235);
  pdf.rect(0, 0, 210, 42, "F");

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(24);
  pdf.setFont("helvetica", "bold");
  pdf.text("PayFlow", 20, 20);

  pdf.setFontSize(11);
  pdf.setFont("helvetica", "normal");
  pdf.text("Transaction Receipt", 20, 31);

  // Payment status
  pdf.setTextColor(60, 60, 60);
  pdf.setFontSize(12);
  pdf.text("Payment status", 20, 58);

  pdf.setFont("helvetica", "bold");
  pdf.text(status, 190, 58, {
    align: "right",
  });

  // Amount
  pdf.setFontSize(11);
  pdf.setFont("helvetica", "normal");
  pdf.text("Transaction amount", 20, 75);

  pdf.setFontSize(22);
  pdf.setFont("helvetica", "bold");
  pdf.text(
    `${isCredit ? "+" : "-"}${formattedAmount}`,
    20,
    87
  );

  // Transaction details
  pdf.setDrawColor(220, 220, 220);
  pdf.line(20, 98, 190, 98);

  const rows = [
    ["Description", description],
    ["Transaction type", transaction?.type || "Payment"],
    ["Date and time", formattedDate],
    ["Reference", String(reference)],
  ];

  if (transaction?.note) {
    rows.push(["Note", String(transaction.note)]);
  }

  if (transaction?.network) {
    rows.push(["Network", String(transaction.network)]);
  }

  if (transaction?.provider) {
    rows.push(["Provider", String(transaction.provider)]);
  }

  if (transaction?.phone) {
    rows.push(["Phone number", String(transaction.phone)]);
  }

  if (transaction?.customerNumber) {
    rows.push([
      "Customer number",
      String(transaction.customerNumber),
    ]);
  }

  let y = 113;

  pdf.setFontSize(10);

  rows.forEach(([label, value]) => {
    // Add a new page if the receipt becomes long.
    if (y > 265) {
      pdf.addPage();
      y = 20;
    }

    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(110, 110, 110);
    pdf.text(label, 20, y);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(40, 40, 40);

    const valueLines = pdf.splitTextToSize(
      String(value),
      95
    );

    pdf.text(valueLines, 190, y, {
      align: "right",
    });

    y += Math.max(15, valueLines.length * 5 + 5);
  });

  // Footer
  if (y > 270) {
    pdf.addPage();
    y = 20;
  }

  pdf.setDrawColor(220, 220, 220);
  pdf.line(20, y, 190, y);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(120, 120, 120);
  pdf.text(
    "Thank you for using PayFlow.",
    105,
    y + 12,
    { align: "center" }
  );

  const safeReference = String(reference)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 50);

  pdf.save(`PayFlow-Receipt-${safeReference}.pdf`);
}


  if (!transaction) return null;

  const amount = Number(
    transaction.amount ?? 0
  );

  const status = String(
    transaction.status ?? "pending"
  ).toLowerCase();

  const isSuccessful = status === "successful";
  const isFailed = status === "failed";

  const reference =
    transaction.reference ||
    transaction.transactionReference ||
    transaction._id ||
    "N/A";

  const description =
    transaction.description ||
    transaction.type ||
    "Transaction";

  const dateValue =
    transaction.createdAt ||
    transaction.date ||
    transaction.timestamp;

  const formattedDate = dateValue
    ? new Date(dateValue).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Date unavailable";

  const isCredit =
    transaction.direction === "credit" ||
    transaction.type === "funding" ||
    transaction.type === "deposit";

  const formattedAmount = new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }
  ).format(amount);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(
        String(reference)
      );

      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <h2 className="font-semibold text-slate-900 dark:text-white">
            Transaction Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction details"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col items-center text-center">
            <div
              className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                isSuccessful
                  ? "bg-emerald-100 text-emerald-600"
                  : isFailed
                  ? "bg-red-100 text-red-600"
                  : "bg-amber-100 text-amber-600"
              }`}
            >
              {isSuccessful ? (
                <CheckCircle2 size={34} />
              ) : isFailed ? (
                <XCircle size={34} />
              ) : (
                <Clock size={34} />
              )}
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              {description}
            </p>

            <h3
              className={`mt-2 text-3xl font-bold ${
                isCredit
                  ? "text-emerald-600"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              {isCredit ? "+" : "-"}
              {formattedAmount}
            </h3>

            <span
              className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                isSuccessful
                  ? "bg-emerald-100 text-emerald-700"
                  : isFailed
                  ? "bg-red-100 text-red-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {status}
            </span>
          </div>

          <div className="my-6 border-t border-dashed border-slate-200 dark:border-slate-700" />

          <div className="space-y-5">
            <DetailRow
              label="Transaction type"
              value={transaction.type || "Payment"}
            />

            <DetailRow
              label="Date and time"
              value={formattedDate}
            />

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Reference number
                </p>

                <p className="mt-1 break-all text-sm font-medium text-slate-900 dark:text-white">
                  {reference}
                </p>
              </div>

              <button
                type="button"
                onClick={copyReference}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
              >
                <Copy size={14} />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            {transaction.note && (
              <DetailRow
                label="Note"
                value={transaction.note}
              />
            )}

            {transaction.network && (
              <DetailRow
                label="Network"
                value={transaction.network}
              />
            )}

            {transaction.provider && (
              <DetailRow
                label="Provider"
                value={transaction.provider}
              />
            )}

            {transaction.phone && (
              <DetailRow
                label="Phone number"
                value={transaction.phone}
              />
            )}

            {transaction.customerNumber && (
              <DetailRow
                label="Customer number"
                value={transaction.customerNumber}
              />
            )}
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <ReceiptText
              size={22}
              className="shrink-0 text-slate-500"
            />
            <button
              type="button"
              onClick={downloadReceipt}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700">
             <ReceiptText size={18} />
               Download PDF Receipt
            </button>

            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
              Keep your transaction reference for
              future enquiries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="max-w-[60%] break-words text-right text-sm font-medium capitalize text-slate-900 dark:text-white">
        {String(value)}
      </p>
    </div>
  );
}
