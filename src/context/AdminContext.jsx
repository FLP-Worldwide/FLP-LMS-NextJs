"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { api } from "@/utils/api";
import { canAccess } from "@/lib/access";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { data: session, status } = useSession();

  // Not the token itself: it is renewed every hour, and the page must not load again for that.
  const loggedIn = Boolean(session?.accessToken);

  const [me, setMe] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // wait until NextAuth resolves session
    if (status === "loading") return;

    // if user is not authenticated
    if (!loggedIn) {
      setMe(null);
      setDashboard(null);
      setLoading(false);
      return;
    }

    async function loadDashboard() {
      setLoading(true);

      // 401 is handled globally in the api interceptor
      try {
        const profile = (await api.get("/me")).data.data;
        setMe(profile);

        // Some staff only have their own attendance and profile.
        if (canAccess(profile.access, "dashboard")) {
          setDashboard((await api.get("/dashboard")).data.data);
        }
      } catch (error) {
        console.error("Profile load failed", error);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [loggedIn, status]);

  return (
    <AdminContext.Provider
      value={{
        me,
        setMe,
        can: (path, write = false) => canAccess(me?.access, path, write),
        dashboard,
        loading,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdmin must be used inside AdminProvider");
  }

  return context;
}
