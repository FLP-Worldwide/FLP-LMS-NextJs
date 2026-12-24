import axios from "axios";
import { getSession, signOut } from "next-auth/react";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 30000,
  // No fixed Content-Type: axios picks JSON or multipart from the data. With a fixed JSON type
  // it would turn uploads into JSON and drop the file.
});

api.interceptors.request.use(
  async (config) => {
    const session = await getSession();

    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;

    if (status === 401 && typeof window !== "undefined") {
      if (!window.__SIGNING_OUT__) {
        window.__SIGNING_OUT__ = true;
        await signOut({ callbackUrl: "/" });
      }
    }

    return Promise.reject(error);
  }
);
