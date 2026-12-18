import { AnimatePresence, motion } from "framer-motion";
import { Wallet, X } from "lucide-react";
import { useState } from "react";

import PaystackPop from "@paystack/inline-js";

import {
  initializeFunding,
  verifyFunding,
} from "../services/WalletService";

export default function FundWalletModal({
  open,
  onClose,
  onSuccess,
}) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePayment = async (event) => {
    event.preventDefault();

    const parsedAmount = Number(amount);

    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < 100
    ) {
      setError(
        "Enter an amount of at least ₦100."
      );
      return;
    }

    try {
      setError("");
      setLoading(true);

      /*
       * STEP 1
       * Create the transaction on our backend.
       */
      const payment =
        await initializeFunding(parsedAmount);

      console.log(
        "PAYSTACK INITIALIZE RESPONSE:",
        payment
      );

      if (
        !payment?.accessCode ||
        !payment?.reference
      ) {
        throw new Error(
          "Paystack did not return a valid payment session."
        );
      }

      /*
       * STEP 2
       * Create Paystack instance.
       */
      const popup = new PaystackPop();

      /*
       * STEP 3
       * Resume the transaction.
       *
       * IMPORTANT:
       * Paystack InlineJS expects the callbacks as the
       * SECOND argument to resumeTransaction().
       */
      popup.resumeTransaction(
        payment.accessCode,
        {
          /*
           * Payment successful
           */
          onSuccess: async (transaction) => {
            console.log(
              "PAYSTACK SUCCESS:",
              transaction
            );

            try {
              /*
               * Verify the transaction on our backend.
               */
              const reference =
                transaction?.reference ||
                payment.reference;

              const verification =
                await verifyFunding(
                  reference
                );

              console.log(
                "WALLET VERIFICATION:",
                verification
              );

              if (
                verification?.status !==
                "success"
              ) {
                setError(
                  verification?.message ||
                    "Payment could not be verified."
                );

                setLoading(false);
                return;
              }

              /*
               * Everything succeeded.
               */
              setLoading(false);
              setAmount("");

              onSuccess?.(
                `Wallet funded successfully. Balance: ₦${Number(
                  verification.balance || 0
                ).toLocaleString("en-NG")}`
              );

              onClose?.();
            } catch (verificationError) {
              console.error(
                "VERIFY PAYMENT ERROR:",
                verificationError
              );

              setLoading(false);

              setError(
                verificationError?.response
                  ?.data?.message ||
                  verificationError?.message ||
                  "Payment succeeded but verification failed."
              );
            }
          },

          /*
           * Customer cancelled/closed payment.
           */
          onCancel: () => {
            console.log(
              "PAYSTACK PAYMENT CANCELLED"
            );

            setLoading(false);

            setError(
              "Payment was cancelled or not completed."
            );
          },

          /*
           * Paystack could not load or process
           * the transaction.
           */
          onError: (paystackError) => {
            console.error(
              "PAYSTACK ERROR:",
              paystackError
            );

            setLoading(false);

            setError(
              paystackError?.message ||
                "Paystack could not process the payment."
            );
          },
        }
      );
    } catch (paymentError) {
      console.error(
        "FUND WALLET ERROR:",
        paymentError
      );

      setLoading(false);

      setError(
        paymentError?.response?.data?.message ||
          paymentError?.message ||
          "Unable to start payment."
      );
    }
  };

  const handleClose = () => {
    if (loading) {
      return;
    }

    setAmount("");
    setError("");

    onClose?.();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close fund wallet"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            onClick={handleClose}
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
                  <Wallet size={21} />
                </div>

                <div>
                  <h2 className="font-extrabold">
                    Fund Wallet
                  </h2>

                  <p className="text-xs text-ink-500">
                    Add money securely with Paystack
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="rounded-full bg-gray-100 p-2 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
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

            {/* Form */}
            <form
              onSubmit={handlePayment}
              className="space-y-5"
            >
              {/* Amount */}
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
                    min="100"
                    step="1"
                    value={amount}
                    disabled={loading}
                    onChange={(event) => {
                      setAmount(
                        event.target.value
                      );
                      setError("");
                    }}
                    placeholder="5,000"
                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-4 pl-10 pr-4 text-lg font-bold outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Quick amounts */}
              <div className="grid grid-cols-4 gap-2">
                {[5000, 10000, 20000, 50000].map(
                  (value) => (
                    <button
                      key={value}
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        setAmount(
                          String(value)
                        )
                      }
                      className="rounded-xl border border-gray-200 py-2 text-xs font-bold transition hover:border-brand-500 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      ₦
                      {value.toLocaleString(
                        "en-NG"
                      )}
                    </button>
                  )
                )}
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{
                  scale: loading ? 1 : 1.05,
                }}
                whileTap={{
                  scale: loading ? 1 : 0.97,
                }}
                disabled={loading}
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-4 font-extrabold text-white shadow-lg shadow-brand-600/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processing payment...
                  </>
                ) : (
                  "Continue to payment"
                )}
              </motion.button>
            </form>

            <p className="mt-4 text-center text-xs leading-5 text-gray-400">
              Payments are processed securely by Paystack.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}