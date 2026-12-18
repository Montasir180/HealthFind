"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  LayoutDashboard,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function DashboardHeader({ user, role, operatorType, setSidebarOpen }) {
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const profilePath =
    role === "admin"
      ? "/dashboard/admin/settings"
      : role === "operator"
        ? "/dashboard/operator/profile"
        : "/dashboard/patient/profile";

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications?limit=10");
      const data = await response.json();
      if (response.ok) {
        setNotifications(data.data?.notifications || []);
        setUnreadCount(data.data?.unreadCount || 0);
      }
    } catch {
      // Bell is non-critical; keep last known state.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/notifications?limit=10");
        const data = await response.json();
        if (!cancelled && response.ok) {
          setNotifications(data.data?.notifications || []);
          setUnreadCount(data.data?.unreadCount || 0);
        }
      } catch {
        // Bell is non-critical; keep last known state.
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function markRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    } catch {
      loadNotifications();
    }
  }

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

        <div className="relative">
          <button
            onClick={() => {
              setBellOpen(!bellOpen);
              setProfileOpen(false);
              if (!bellOpen) loadNotifications();
            }}
            className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            aria-label="Notifications"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 top-14 w-80 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
              <p className="px-3 py-2 text-sm font-bold text-[#102A56]">Notifications</p>
              {notifications.length === 0 ? (
                <p className="px-3 py-4 text-sm text-slate-400">No notifications yet.</p>
              ) : (
                <div className="max-h-80 space-y-1 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n._id}
                      onClick={() => markRead(n._id)}
                      className={`w-full rounded-xl px-3 py-2.5 text-left hover:bg-blue-50 ${n.isRead ? "" : "bg-blue-50/60"}`}
                    >
                      <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">{n.message}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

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

              <Link
                href="/dashboard"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50"
              >
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <Link
                href={profilePath}
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50"
              >
                <UserRound size={17} />
                My Profile
              </Link>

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