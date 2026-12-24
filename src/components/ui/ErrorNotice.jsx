"use client";

import { useEffect, useRef } from "react";
import { apiError } from "@/lib/apiError";
import { useToast } from "./ToastProvider";

/**
 * No failed save goes unnoticed: shows errors passed to notifyError(), and failed API calls
 * that a page did not catch at all.
 */
export default function ErrorNotice() {
  const toast = useToast();
  const latest = useRef(toast);

  useEffect(() => {
    latest.current = toast;
  }, [toast]);

  useEffect(() => {
    // 401 already leads to the login page.
    const show = (error) => {
      if (error?.response?.status !== 401) latest.current.error(apiError(error));
    };
    const onError = (event) => show(event.detail);
    const onRejection = (event) => {
      if (event.reason?.isAxiosError) show(event.reason);
    };

    window.addEventListener("app:error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    return () => {
      window.removeEventListener("app:error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
