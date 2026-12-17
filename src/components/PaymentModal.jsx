
import { useEffect, useState } from "react";
import { X, Smartphone, ReceiptText } from "lucide-react";
import { buyAirtime, payBill } from "../services/walletService";

const billProviders = {
  electricity: [
    "Ikeja Electric",
    "Eko Electric",
    "Abuja Electric",
    "Kano Electric",
    "Ibadan Electric",
  ],
  tv: ["DSTV", "GOtv", "Startimes"],
};

export default function PaymentModal({
  open,
  type,
  onClose,
  onSuccess,
}) {
  const [network, setNetwork] = useState("MTN");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("electricity");
  const [provider, setProvider] = useState("Ikeja Electric");
  const [customerNumber, setCustomerNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isAirtime = type === "airtime";

  useEffect(() => {
    if (open) {
      setNetwork("MTN");
      setPhone("");
      setCategory("electricity");
      setProvider("Ikeja Electric");
      setCustomerNumber("");
      setAmount("");
      setError("");
      setSubmitting(false);
    }
  }, [open, type]);

  useEffect(() => {
    const providers = billProviders[category];

    if (providers && !providers.includes(provider)) {
      setProvider(providers[0]);
    }
  }, [category, provider]);

  if (!open) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const value = Number(amount);

    if (!Number.isSafeInteger(value) || value <= 0) {
      setError("Enter a valid amount in naira.");
      return;
    }

    

const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");

if (
  isAirtime &&
  !/^(0\d{10}|\+234\d{10}|234\d{10})$/.test(normalizedPhone)
) {
  setError("Enter a valid Nigerian phone number.");
  return;
}


    if (
      !isAirtime &&
      !/^[a-zA-Z0-9-]{5,30}$/.test(customerNumber.trim())
    ) {
      setError("Enter a valid customer or decoder number.");
      return;
    }

    
const confirmed = window.confirm(
  `Confirm this demo payment of ₦${value.toLocaleString()}? No real service will be purchased.`
);


    if (!confirmed) return;

    try {
      setSubmitting(true);

      let result;

      if (isAirtime) {
        result = await buyAirtime({
          network,
          phone: normalizedPhone,
          amount: value,
        });
      } else {
        result = await payBill({
          category,
          provider,
          customerNumber: customerNumber.trim(),
          amount: value,
        });
      }

      onSuccess(
        result?.message || "Demo payment successful."
      );
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Payment failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "mt-1 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-auto w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              {isAirtime ? (
                <Smartphone size={22} />
              ) : (
                <ReceiptText size={22} />
              )}
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-gray-900">
                {isAirtime ? "Buy Airtime" : "Pay Bills"}
              </h2>
              <p className="text-xs text-gray-500">
                Demo mode · No real payment
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close payment modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isAirtime ? (
            <>
              <div>
                <label className="text-sm font-bold text-gray-700">
                  Mobile network
                </label>
                <select
                  className={fieldClass}
                  value={network}
                  onChange={(event) => setNetwork(event.target.value)}
                >
                  <option value="MTN">MTN</option>
                  <option value="Airtel">Airtel</option>
                  <option value="Glo">Glo</option>
                  <option value="9mobile">9mobile</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700">
                  Phone number
                </label>
                <input
                  className={fieldClass}
                  type="tel"
                  placeholder="08012345678"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-sm font-bold text-gray-700">
                  Bill type
                </label>
                <select
                  className={fieldClass}
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="electricity">Electricity</option>
                  <option value="tv">TV subscription</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700">
                  Provider
                </label>
                <select
                  className={fieldClass}
                  value={provider}
                  onChange={(event) => setProvider(event.target.value)}
                >
                  {billProviders[category].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700">
                  {category === "electricity"
                    ? "Meter number"
                    : "Decoder / smartcard number"}
                </label>
                <input
                  className={fieldClass}
                  placeholder="Enter customer number"
                  value={customerNumber}
                  onChange={(event) =>
                    setCustomerNumber(event.target.value)
                  }
                  required
                />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-bold text-gray-700">
              Amount (₦)
            </label>
            <input
              className={fieldClass}
              type="number"
              min="1"
              step="1"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            This is a simulated payment. No airtime will be delivered and
            no actual electricity or TV account will be credited.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 font-extrabold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Processing..." : "Confirm demo payment"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 font-bold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}
