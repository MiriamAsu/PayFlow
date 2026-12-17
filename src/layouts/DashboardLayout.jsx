import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import BottomNav from "../components/BottomNav";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </main>

      <BottomNav />
    </div>
  );
}