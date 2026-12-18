"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function DashboardHeader({ user, setSidebarOpen }) {
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await authClient.signOut();

    router.replace("/sign-in");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left */}
      <div className="flex items-center gap-4">

        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-[#102A56]">
            Dashboard
          </h2>

          <p className="hidden text-xs text-slate-400 sm:block">
            Welcome back to HealthFind
          </p>
        </div>

      </div>

      {/* Right */}
      <div className="flex items-center gap-3">

        <button
          className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
          aria-label="Notifications"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="relative">

          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <UserRound size={21} />
            </div>

            <div className="hidden text-left sm:block">

              <p className="max-w-36 truncate text-sm font-bold text-slate-800">
                {user.name}
              </p>

              <p className="max-w-36 truncate text-xs text-slate-400">
                {user.email}
              </p>

            </div>

            <ChevronDown size={16} className="text-slate-400" />

          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 w-52 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Sign Out
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}