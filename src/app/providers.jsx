"use client";

import { SessionProvider } from "next-auth/react";
import AuthSync from "../context/AuthSync";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { ToastProvider } from "@/components/ui/ToastProvider";

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <AuthSync />
        <ErrorNotice />
        {children}
      </ToastProvider>
    </SessionProvider>
  );
}
