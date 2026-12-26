
"use client";

import { useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false); // on a phone

  return (
  <AdminProvider>
  {/* Messages shown here survive going to another page. */}
  <ConfigProvider form={{ validateMessages: formMessages }}>
  <App component={false}>
   {/* dvh: without the part that a phone's browser covers with its own bars */}
   <div className="h-dvh flex bg-gray-50 overflow-hidden">

      <AdminSidebar menuOpen={menuOpen} closeMenu={() => setMenuOpen(false)} />

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <AdminHeader openMenu={() => setMenuOpen(true)} />
        <main className="admin-page flex-1 min-h-0 overflow-auto">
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
