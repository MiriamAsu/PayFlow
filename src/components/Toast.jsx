import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

export default function Toast({
  message,
  open,
  onClose,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{
            opacity: 0,
            x: 60,
            y: -20,
          }}
          animate={{
            opacity: 1,
            x: 0,
            y: 0,
          }}
          exit={{
            opacity: 0,
            x: 60,
            y: -20,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 24,
          }}
          className="
            fixed
            right-4
            top-4
            z-[100]
            flex
            max-w-sm
            items-center
            gap-3
            rounded-2xl
            bg-white
            px-4
            py-3
            shadow-lifted
          "
        >
          <CheckCircle2
            className="text-brand-600"
            size={21}
          />

          <p className="flex-1 text-sm font-semibold">
            {message}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={17} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}