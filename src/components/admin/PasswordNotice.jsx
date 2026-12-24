"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";

/** The first password is known to whoever created the login, so ask for a new one. */
export default function PasswordNotice() {
  const { me } = useAdmin();
  const pathname = usePathname();

  if (!me?.must_change_password || pathname === "/admin/change-password") return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-sm text-amber-900">
      You are still using the password that was created for you.{" "}
      <Link href="/admin/change-password" className="underline font-medium">
        Choose your own password
      </Link>
    </div>
  );
}
