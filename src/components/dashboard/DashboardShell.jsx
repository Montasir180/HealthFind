"use client";

import { useState } from "react";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

export default function DashboardShell({ children, user, role, operatorType }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      <DashboardSidebar
        role={role}
        operatorType={operatorType}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="min-h-screen lg:ml-72">

        <DashboardHeader
          user={user}
          role={role}
          operatorType={operatorType}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Dashboard Content */}
        <div className="mx-4 my-6 sm:mx-6 lg:mx-8 xl:mx-10 2xl:mx-14">

          <div className="w-full space-y-8">
            {children}
          </div>

        </div>

      </div>

    </div>
  );
}