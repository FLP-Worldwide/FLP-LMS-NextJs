// src/components/admin/AdminHeader.jsx
"use client";

import React, { useState } from "react";
import {
  BellOutlined,
  MenuOutlined,
  UserOutlined,
  LogoutOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useAdmin } from "@/context/AdminContext";
import { api } from "@/utils/api";
import SearchPopup from "./SearchPopup";

export default function AdminHeader({ openMenu }) {
  const { me, dashboard } = useAdmin();
  const [openSearch, setOpenSearch] = useState(false);

  async function handleLogout() {
    // Also ends the session at the API, so the token cannot be used any more.
    await api.post("/logout").catch(() => {});
    await signOut({ callbackUrl: "/" });
  }

  const institute = dashboard?.institute || me?.institute;
  const instituteName = [institute?.name, institute?.city, institute?.state].filter(Boolean).join(", ");
  const planName = dashboard?.subscription?.plan?.name;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white">
        <div className="max-w-full mx-auto px-3 sm:px-6 py-1 flex items-center justify-between gap-4 border-b border-gray-100">

          {/* LEFT */}
          <div className="flex items-center gap-2 md:gap-4 min-w-0">
            <button onClick={openMenu} className="p-2 -ml-1 rounded-md hover:bg-gray-50 md:hidden" aria-label="Open the menu">
              <MenuOutlined style={{ fontSize: 18 }} />
            </button>

            <span className="text-sm font-semibold truncate md:hidden">{institute?.name || "FLP ERP"}</span>

            {instituteName && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700 hidden md:inline">
                {institute?.sid} · {instituteName}
              </span>
            )}

            {planName && (
              <span className="px-2 py-1 text-xs text-blue-700 hidden md:inline">
                {planName} plan
              </span>
            )}
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
            {/* SEARCH */}
            <button
              onClick={() => setOpenSearch(true)}
              className="p-2 rounded-md hover:bg-gray-50 transition"
              title="Search"
            >
              <SearchOutlined style={{ fontSize: 18 }} />
            </button>

            {/* NOTIFICATIONS */}
            <button
              className="p-2 rounded-md hover:bg-gray-50 transition"
              title="Notifications"
            >
              <BellOutlined style={{ fontSize: 18 }} />
            </button>

            {/* USER */}
            <Link href="/admin/profile" title="My profile" className="flex items-center gap-3">
              <div className="rounded-full bg-blue-600 w-9 h-9 flex items-center justify-center text-white shadow-sm">
                <UserOutlined />
              </div>

              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-medium">
                  {me?.name}
                </span>
                <span className="text-xs text-gray-500">
                  {me?.email}
                </span>
              </div>
            </Link>

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-md hover:bg-red-50 text-red-600 transition"
              title="Logout"
            >
              <LogoutOutlined style={{ fontSize: 18 }} />
            </button>
          </div>
        </div>
      </header>

      {/* SEARCH POPUP */}
      <SearchPopup open={openSearch} onClose={() => setOpenSearch(false)} />
    </>
  );
}
