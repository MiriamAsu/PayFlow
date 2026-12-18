import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  ArrowRight,
  Search,
  Send,
  User,
  X,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  findRecipient,
  sendMoney,
} from "../services/WalletService";

export default function SendMoneyModal({
  open,
  onClose,
  onSuccess,
}) {
  const [search, setSearch] =
    useState("");

  const [recipient, setRecipient] =
    useState(null);

  const [amount, setAmount] =
    useState("");

  const [note, setNote] =
    useState("");

  const [searching, setSearching] =
    useState(false);

  const [sending, setSending] =
    useState(false);
  const sendingRef = useRef(false);
  const idempotencyKeyRef = useRef(null);
  const transferFingerprintRef = useRef("");

  const [error, setError] =
    useState("");

  /*
   * Reset form whenever modal closes.
   */
  useEffect(() => {
    if (!open) {
      setSearch("");
      setRecipient(null);
      setAmount("");
      setNote("");
      setError("");
      setSearching(false);
      setSending(false);
    }
  }, [open]);

  /*
   * Search recipient
   */
  const handleSearch = async () => {
    const query = search.trim();

    if (!query) {
      setError(
        "Enter an email or phone number."
      );

      return;
    }

    try {
      setError("");
      setSearching(true);
      setRecipient(null);

      const data =
        await findRecipient(query);

      const found =
        data?.recipient;

      if (!found) {
        setError(
          "Recipient could not be found."
        );

        return;
      }

      setRecipient(found);
    } catch (searchError) {
      console.error(
        "RECIPIENT SEARCH ERROR:",
        searchError
      );

      setError(
        searchError?.response?.data
          ?.message ||
          "Unable to find recipient."
      );
    } finally {
      setSearching(false);
    }
  };

  /*
   * Send money
   */
 const handleSend = async (event) => {
  event.preventDefault();

  // Get the recipient ID safely
  const recipientId =
    recipient?.id || recipient?._id;

  if (!recipientId) {
    setError("Please find a recipient first.");
    return;
  }

  const parsedAmount = Number(amount);

  if (
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0
  ) {
    setError("Enter a valid amount.");
    return;
  }
  // Prevent duplicate submissions
if (sendingRef.current) {
  return;
}

sendingRef.current = true;

  try {
    setSending(true);

    const transferFingerprint = JSON.stringify({
  recipientId,
  amount: parsedAmount,
  note: note.trim(),
});

if (
  transferFingerprintRef.current !==
  transferFingerprint
) {
  idempotencyKeyRef.current = crypto.randomUUID();

  transferFingerprintRef.current =
    transferFingerprint;
}

const transferData = {
  recipientId,
  amount: parsedAmount,
  note: note.trim(),
  idempotencyKey: idempotencyKeyRef.current,
};

    const result = await sendMoney(
      transferData
    );

    setSending(false);
    idempotencyKeyRef.current = null;
    transferFingerprintRef.current = "";
    onSuccess?.(
  result?.transfer?.alreadyProcessed
    ? "This transfer was already processed. Your wallet was not charged again."
    : `₦${parsedAmount.toLocaleString(
        "en-NG"
      )} sent successfully to ${
        recipient?.name || "recipient"
      }.`
);

    onClose?.();
  } catch (sendError) {
  console.error(
    "SEND MONEY ERROR:",
    sendError
  );

  setSending(false);

  setError(
    sendError?.response?.data?.message ||
      sendError?.message ||
      "Unable to complete transfer."
  );
} finally {
  sendingRef.current = false;
}
};

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close send money"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            onClick={() => {
              if (!sending) {
                onClose?.();
              }
            }}
            className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{
              y: "100%",
            }}
            animate={{
              y: 0,
            }}
            exit={{
              y: "100%",
            }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 28,
            }}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-xl rounded-t-[2rem] bg-white p-6 shadow-2xl md:bottom-1/2 md:translate-y-1/2 md:rounded-3xl"
          >
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <Send size={20} />
                </div>

                <div>
                  <h2 className="font-extrabold">
                    Send Money
                  </h2>

                  <p className="text-xs text-gray-500">
                    Send securely to another PayFlow user
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                className="rounded-full bg-gray-100 p-2 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="space-y-5"
            >
              {/* Recipient search */}
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Recipient email or phone
                </label>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={search}
                      disabled={sending}
                      onChange={(
                        event
                      ) => {
                        setSearch(
                          event.target.value
                        );

                        setRecipient(
                          null
                        );

                        setError("");
                      }}
                      onKeyDown={(
                        event
                      ) => {
                        if (
                          event.key ===
                          "Enter"
                        ) {
                          event.preventDefault();

                          handleSearch();
                        }
                      }}
                      placeholder="email@example.com"
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-sm font-semibold outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={
                      handleSearch
                    }
                    disabled={
                      searching ||
                      sending
                    }
                    className="rounded-2xl bg-brand-600 px-5 text-sm font-extrabold text-white disabled:opacity-60"
                  >
                    {searching
                      ? "..."
                      : "Find"}
                  </button>
                </div>
              </div>

              {/* Recipient */}
              {recipient && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: 8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="rounded-2xl border border-brand-100 bg-brand-50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-white font-extrabold text-brand-600 shadow-sm">
                      {recipient.name
                        ?.charAt(0)
                        ?.toUpperCase() || (
                        <User
                          size={20}
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-extrabold text-gray-900">
                        {recipient.name}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {recipient.email}
                      </p>

                      {recipient.phone && (
                        <p className="text-xs text-gray-400">
                          {recipient.phone}
                        </p>
                      )}
                    </div>

                    <div className="ml-auto text-brand-600">
                      <ArrowRight
                        size={18}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Amount */}
              {recipient && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      Amount
                    </label>

                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-500">
                        ₦
                      </span>

                      <input
                        autoFocus
                        type="number"
                        min="1"
                        step="1"
                        value={amount}
                        disabled={
                          sending
                        }
                        onChange={(
                          event
                        ) => {
                          setAmount(
                            event.target.value
                          );

                          setError("");
                        }}
                        placeholder="1,000"
                        className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-4 pl-10 pr-4 text-xl font-extrabold outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
                      />
                    </div>
                  </div>

                  {/* Note */}
                  <div>
                    <label className="mb-2 block text-sm font-bold">
                      Note
                      <span className="ml-1 font-normal text-gray-400">
                        (optional)
                      </span>
                    </label>

                    <input
                      type="text"
                      value={note}
                      disabled={sending}
                      onChange={(
                        event
                      ) =>
                        setNote(
                          event.target.value
                        )
                      }
                      placeholder="What is this payment for?"
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100"
                    />
                  </div>

                  {/* Submit */}
                  <motion.button
                    type="submit"
                    disabled={
                      sending
                    }
                    whileHover={{
                      scale: sending
                        ? 1
                        : 1.03,
                    }}
                    whileTap={{
                      scale: 0.97,
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-4 font-extrabold text-white shadow-lg shadow-brand-600/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send
                          size={18}
                        />
                        Send Money
                      </>
                    )}
                  </motion.button>
                </>
              )}
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}