import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
} from "lucide-react";

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let animationFrame;
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 3);

      setValue(target * eased);

      if (progress < 1) {
        animationFrame =
          requestAnimationFrame(animate);
      }
    };

    animationFrame =
      requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [target, duration]);

  return value;
}

export default function BalanceCard({
  balance,
  income,
  spending,
  showBalance,
  onToggleBalance,
}) {
  const animatedBalance = useCountUp(balance);

  const formattedBalance =
    animatedBalance.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 24,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
      }}
      whileHover={{
        y: -5,
        boxShadow:
          "0 24px 50px rgba(0,0,0,0.12)",
      }}
      className="
        relative
        overflow-hidden
        rounded-4xl
        bg-gradient-to-br
        from-brand-600
        via-brand-500
        to-brand-700
        p-6
        text-white
        shadow-soft
      "
    >
      <div
        className="
          absolute
          -right-14
          -top-14
          h-44
          w-44
          rounded-full
          bg-white/10
        "
      />

      <div
        className="
          absolute
          -bottom-24
          right-10
          h-52
          w-52
          rounded-full
          bg-white/5
        "
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/70">
              Available Balance
            </p>

            <div className="mt-2 flex items-center gap-3">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {showBalance
                  ? `₦${formattedBalance}`
                  : "₦••••••••"}
              </h2>

              <button
                type="button"
                onClick={onToggleBalance}
                className="
                  rounded-full
                  p-2
                  transition
                  hover:bg-white/10
                "
                aria-label="Toggle balance visibility"
              >
                {showBalance ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div
            className="
              grid
              h-11
              w-11
              place-items-center
              rounded-2xl
              bg-white/15
              text-lg
              font-bold
              backdrop-blur
            "
          >
            ₦
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-5">
          <div>
            <div className="mb-1 flex items-center gap-1 text-xs text-white/60">
              <ArrowDownLeft size={13} />
              Total income
            </div>

            <p className="font-bold">
              ₦
              {income.toLocaleString("en-NG")}
            </p>
          </div>

          <div>
            <div className="mb-1 flex items-center gap-1 text-xs text-white/60">
              <ArrowUpRight size={13} />
              Total spent
            </div>

            <p className="font-bold">
              ₦
              {spending.toLocaleString("en-NG")}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}