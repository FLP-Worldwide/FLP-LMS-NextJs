import axios from "axios";
import { getSession, signOut } from "next-auth/react";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 30000,
  // No fixed Content-Type: axios picks JSON or multipart from the data. With a fixed JSON type
  // it would turn uploads into JSON and drop the file.
});

// Asking for the session also renews the token when needed. Requests sent together ask once.
let asking = null;

function currentSession() {
  asking ??= getSession().finally(() => {
    asking = null;
  });

  return asking;
}

api.interceptors.request.use(async (config) => {
  const session = await currentSession();

  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status !== 401 || typeof window === "undefined") {
      return Promise.reject(error);
    }

    const session = await currentSession();
    const sent = error.config.headers.Authorization;

    // Renewed in the meantime, for example after a password change
    if (session?.accessToken && sent !== `Bearer ${session.accessToken}` && !error.config.sentAgain) {
      return api({ ...error.config, sentAgain: true });
    }

    // Only a login that has really ended leads to the login page, not a server that was busy for a moment.
    if (!session?.renewalFailed && !window.__SIGNING_OUT__) {
      window.__SIGNING_OUT__ = true;
      await signOut({ callbackUrl: "/" });
    }

    return Promise.reject(error);
  }
);
