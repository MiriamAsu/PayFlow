import {
  Smartphone,
  Send,
  ReceiptText,
  Wallet,
} from "lucide-react";

import { motion } from "framer-motion";

export default function QuickActions({
  onSend,
  onFund,
  onBills,
  onAirtime,
}) {
  const actions = [
    {
      label: "Send",
      icon: Send,
      onClick: onSend,
    },
    {
      label: "Fund",
      icon: Wallet,
      onClick: onFund,
    },
    {
      label: "Bills",
      icon: ReceiptText,
      onClick: onBills,
    },
    {
      label: "Airtime",
      icon: Smartphone,
      onClick: onAirtime,
    },
  ];

  return (
    <div>
      <h2 className="mb-3 text-lg font-extrabold text-gray-900">
        Quick Actions
      </h2>

      <div className="grid grid-cols-4 gap-3">
        {actions.map(
          ({
            label,
            icon: Icon,
            onClick,
          }) => (
            <motion.button
              key={label}
              type="button"
              whileHover={{
                y: -3,
                scale: 1.03,
              }}
              whileTap={{
                scale: 0.96,
              }}
              onClick={
                onClick ||
                (() => {})
              }
              className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-gray-100 transition hover:shadow-md"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon size={20} />
              </span>

              <span className="text-xs font-extrabold text-gray-800">
                {label}
              </span>
            </motion.button>
          )
        )}
      </div>
    </div>
  );
}