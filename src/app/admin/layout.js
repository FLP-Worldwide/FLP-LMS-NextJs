
"use client";

import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import PasswordNotice from "@/components/admin/PasswordNotice";
import { AdminProvider } from "@/context/AdminContext";


export default function AdminLayout({ children }) {

  return (
  <AdminProvider>
   <div className="h-screen flex bg-gray-50 overflow-hidden">

      {/* Sidebar fixed column */}
      <div className="flex-shrink-0">
        <AdminSidebar />
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-auto">
          <PasswordNotice />
          <div className="max-w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  </AdminProvider>
  );
}
