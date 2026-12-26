"use client";

import { useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { setAccessToken, clearAccessToken } from "@/utils/token";

export default function AuthSync() {
  const { data: session, status } = useSession();

  useEffect(() => {
    // When logged in → store token in memory
    if (session?.accessToken) {
      setAccessToken(session.accessToken);
    }

    // When logged out → clear token
    if (status === "unauthenticated") {
      clearAccessToken();
    }

    // reset logout guard
    window.__SIGNING_OUT__ = false;

    // The API ended the login: the password was changed, or it was not used for a month.
    if (status === "authenticated" && !session?.accessToken) {
      window.__SIGNING_OUT__ = true;
      signOut({ callbackUrl: "/" });
    }
  }, [session?.accessToken, status]);

  return null;
}
