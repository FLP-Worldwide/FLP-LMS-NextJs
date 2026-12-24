
"use client";

import { App, ConfigProvider } from "antd";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import PasswordNotice from "@/components/admin/PasswordNotice";
import { AdminProvider } from "@/context/AdminContext";


const formMessages = {
  required: "Please fill this in.",
  types: { email: "This is not a valid email address." },
};

export default function AdminLayout({ children }) {

  return (
  <AdminProvider>
  {/* Messages shown here survive going to another page. */}
  <ConfigProvider form={{ validateMessages: formMessages }}>
  <App component={false}>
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
  </App>
  </ConfigProvider>
  </AdminProvider>
  );
}
