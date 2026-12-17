import { motion } from "framer-motion";
import {
  BarChart3,
  CreditCard,
  Home,
  LogOut,
  ReceiptText,
  Settings,
  Wallet,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: Home,
  },
  {
    name: "Transactions",
    path: "/transactions",
    icon: ReceiptText,
  },
  {
    name: "Wallet",
    path: "/wallet",
    icon: Wallet,
  },
  {
    name: "Cards",
    path: "/cards",
    icon: CreditCard,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside
      className="
        fixed
        left-0
        top-0
        hidden
        h-screen
        w-64
        border-r
        border-gray-100
        bg-white
        p-6
        md:flex
        md:flex-col
      "
    >
      {/* Logo */}

      <div className="mb-10 flex items-center gap-3">
        <div
          className="
            grid
            h-11
            w-11
            place-items-center
            rounded-2xl
            bg-brand-600
            font-black
            text-white
          "
        >
          P
        </div>

        <div>
          <h1 className="text-lg font-extrabold">
            PayFlow
          </h1>

          <p className="text-xs text-ink-500">
            Payments made simple
          </p>
        </div>
      </div>

      {/* Navigation */}

      <nav className="flex-1 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
            >
              {({ isActive }) => (
                <motion.div
                  whileHover={{ x: 4 }}
                  className={`
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    font-semibold
                    transition
                    ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-500 hover:bg-gray-50 hover:text-ink-900"
                    }
                  `}
                >
                  <Icon size={18} />

                  {item.name}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Support */}

      <div className="rounded-2xl bg-ink-900 p-4 text-white">
        <Wallet
          size={20}
          className="text-brand-400"
        />

        <p className="mt-3 text-sm font-bold">
          Need help?
        </p>

        <p className="mt-1 text-xs leading-5 text-white/50">
          Our support team is available 24/7.
        </p>

        <button
          type="button"
          onClick={logout}
          className="
            mt-4
            flex
            w-full
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-red-500/10
            px-4
            py-3
            text-sm
            font-semibold
            text-red-300
            transition
            hover:bg-red-500/20
          "
        >
          <LogOut size={16} />

          Logout
        </button>
      </div>
    </aside>
  );
}