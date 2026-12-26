"use client";

import React, { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CloseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  RightOutlined,
  DownOutlined,
  DoubleRightOutlined,
} from "@ant-design/icons";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import { visibleMenu } from "@/lib/access";
import { instituteNav, superAdminNav } from "./MenuConfig";

// "/admin/staff" is not a parent of "/admin/staff-x".
const isUnder = (pathname, href) => pathname === href || pathname.startsWith(`${href}/`);

const phone = () => window.matchMedia("(max-width: 767px)");
const isPhoneWidth = () => phone().matches;
const onWidthChange = (listener) => {
  const query = phone();
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

/** At the side on a computer. On a phone it covers the page and closes after choosing one. */
export default function AdminSidebar({ menuOpen, closeMenu }) {
  const pathname = usePathname();
  const { me } = useAdmin();

  const isPhone = useSyncExternalStore(onWidthChange, isPhoneWidth, () => false);
  const [folded, setFolded] = useState(false);
  const collapsed = folded && !isPhone;
  const [openKeys, setOpenKeys] = useState([]);

  const nav = useMemo(
    () => visibleMenu(me?.role === "super_admin" ? superAdminNav : instituteNav, me),
    [me]
  );

  // "/admin/staff/check-ins" also lies under "/admin/staff": only the closest entry is the current one.
  const currentHref = nav
    .flatMap((item) => item.children || [])
    .map((child) => child.href)
    .filter((href) => pathname && isUnder(pathname, href))
    .sort((a, b) => b.length - a.length)[0];

  function toggle(key) {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  useEffect(() => {
    if (!pathname) return;

    const parent = nav.find(
      (item) =>
        item.children &&
        item.children.some((child) =>
          isUnder(pathname, child.href)
        )
    );

    if (parent) {
      setOpenKeys([parent.key]);
    }
  }, [pathname, nav]);




  return (
    <>
    {menuOpen && <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={closeMenu} />}
    <aside
      className={`h-full flex-shrink-0 transition-all duration-200 ${collapsed ? "w-20" : "w-64"}
        max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:w-72 max-md:max-w-[85vw]
        ${menuOpen ? "" : "max-md:-translate-x-full max-md:invisible"}`}
    >
      <div className="h-full bg-gray-800 text-white shadow-sm flex flex-col p-4">


        {/* BRAND */}
        <div className="flex items-center justify-between mb-4">
          {!collapsed && (
            <div>
              <div className="font-semibold">FLP ERP</div>
              <div className="text-xs text-gray-50 capitalize ">
                {me?.role?.replaceAll("_", " ")}
              </div>
            </div>
          )}

          <button onClick={() => setFolded(!folded)} className="max-md:hidden" aria-label={folded ? "Unfold the menu" : "Fold the menu"}>
            {folded ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>
          <button onClick={closeMenu} className="p-2 -mr-2 md:hidden" aria-label="Close the menu">
            <CloseOutlined />
          </button>
        </div>

        {/* NAV */}
        <nav
          className="flex-1 overflow-y-auto erp-scroll space-y-1"
          onClick={(e) => e.target.closest("a") && closeMenu()}
        >

          {nav.map((item) => {
            const isOpen = openKeys.includes(item.key);

            if (!item.children) {
              return (
                <Link key={item.key} href={item.href}>
                  <div
                    className={`px-3 py-2 rounded-lg text-sm flex gap-3 hover:bg-gray-50 hover:text-black 
                    ${
                      pathname === item.href
                        ? "bg-blue-50 text-blue-700"
                        : ""
                    }`}
                  >
                    {item.icon}
                    {!collapsed && item.label}
                  </div>
                </Link>
              );
            }

            return (
              <div key={item.key}>
                <button
                  onClick={() => {
                    setFolded(false);
                    toggle(item.key);
                  }}
                  className="w-full px-3 py-2 flex justify-between rounded-lg hover:bg-gray-50 hover:text-black"
                >
                  <div className="flex gap-3 text-sm">
                    {item.icon}
                    {!collapsed && item.label}
                  </div>

                  {!collapsed &&
                    (isOpen ? (
                      <DownOutlined className="text-[10px]" />
                    ) : (
                      <RightOutlined className="text-[10px]" />
                    ))}
                </button>

                {!collapsed && isOpen && (
                  <div className="ml-9 space-y-1">
                    {item.children.map((sub) => {
                      const isActive = sub.href === currentHref;

                      return (
                        <Link key={sub.key} href={sub.href}>
                          <div
                            className={`px-3 py-1.5 text-sm rounded
                            ${
                              isActive
                                ? "bg-blue-50 text-blue-700"
                                : "hover:bg-gray-50 hover:text-black"
                            }`}
                          >
                            <DoubleRightOutlined className="text-[10px]"/> {sub.label}
                          </div>
                        </Link>
                      );
                    })}

                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={`text-xs text-gray-400 pt-3 ${collapsed ? "hidden" : ""}`}>
          v1.0 • {me?.role === "super_admin"
            ? "Platform"
            : me?.institute?.type === "coaching"
            ? "Coaching ERP"
            : "School ERP"}
        </div>
      </div>
    </aside>
    </>
  );
}
