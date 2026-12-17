import {
  Home,
  MoreHorizontal,
  ReceiptText,
  Send,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function BottomNav() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <nav
      className="
        fixed
        bottom-0
        left-0
        right-0
        z-40
        flex
        items-center
        justify-around
        border-t
        border-gray-100
        bg-white
        px-3
        py-3
        md:hidden
      "
    >
      {/* Home */}

      <NavLink
        to="/dashboard"
        className="flex flex-col items-center gap-1"
      >
        {({ isActive }) => (
          <>
            <Home
              size={20}
              className={
                isActive
                  ? "text-brand-600"
                  : "text-gray-400"
              }
            />

            <span
              className={
                isActive
                  ? "text-[10px] font-bold text-brand-600"
                  : "text-[10px] text-gray-400"
              }
            >
              Home
            </span>
          </>
        )}
      </NavLink>

      {/* Transactions */}

      <NavLink
        to="/transactions"
        className="flex flex-col items-center gap-1"
      >
        {({ isActive }) => (
          <>
            <ReceiptText
              size={20}
              className={
                isActive
                  ? "text-brand-600"
                  : "text-gray-400"
              }
            />

            <span
              className={
                isActive
                  ? "text-[10px] font-bold text-brand-600"
                  : "text-[10px] text-gray-400"
              }
            >
              History
            </span>
          </>
        )}
      </NavLink>

      {/* Send */}

      <button
        type="button"
        onClick={() => navigate("/dashboard?send=true")}
        className="
          grid
          h-12
          w-12
          -translate-y-4
          place-items-center
          rounded-full
          bg-brand-600
          text-white
          shadow-xl
          transition
          hover:scale-105
        "
      >
        <Send size={20} />
      </button>

      {/* Logout */}

      <button
        type="button"
        onClick={logout}
        className="flex flex-col items-center gap-1"
      >
        <MoreHorizontal
          size={20}
          className="text-gray-400"
        />

        <span className="text-[10px] text-gray-400">
          Logout
        </span>
      </button>
    </nav>
  );
}