"use client";

import React, { useState } from "react";
import { Layout, Card, Input, Button, message } from "antd";
import { getSession, signIn, signOut } from "next-auth/react";
import { homePath } from "@/lib/access";
import { api } from "@/utils/api";
import { useRouter } from "next/navigation";

const { Content } = Layout;

export default function Home() {
  const router = useRouter();

  // 🔹 FORM STATE
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      message.warning("Please enter email and password");
      return;
    }

    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!res?.ok) {
      setLoading(false);
      message.error(res?.error || "Invalid email or password");
      return;
    }

    try {
      await getSession();
      const { data } = await api.get("/me");

      if (data.data.role === "student") {
        await signOut({ redirect: false });
        message.error("This account has no access to the panel.");
        return;
      }

      router.replace(homePath(data.data));
    } catch {
      message.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      <Content className="flex-1 mx-auto max-w-7xl px-6 py-24">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* LEFT CONTENT */}
          <div className="space-y-6 px-6 py-2">
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Smart School Management System
            </h1>
            <p className="text-lg text-zinc-600 max-w-xl">
              Manage students, fees, staff, hostel, and more — all in one secure
              platform designed for modern institutions.
            </p>
            <ul className="space-y-3 text-zinc-600">
              <li>• Student & Admission Management</li>
              <li>• Fees, Hostel & Staff Control</li>
              <li>• License-based & Secure Access</li>
            </ul>
          </div>

          {/* RIGHT FORM */}
          <div className="flex justify-center">
            <Card className="w-full max-w-md rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold mb-2">Login</h2>
                  <p className="text-sm text-zinc-500 mb-6">
                    Access your dashboard
                  </p>

                  <div className="flex flex-col gap-5">
                    <Input
                      size="large"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input.Password
                      size="large"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onPressEnter={handleLogin}
                    />

                    <Button
                      type="primary"
                      size="large"
                      loading={loading}
                      onClick={handleLogin}
                      className="w-full rounded-xl bg-blue-600 hover:bg-blue-700"
                    >
                      Login
                    </Button>

                    <div className="text-center text-sm text-zinc-500">
                      New school or coaching? Your account is created by FLP. Please contact us.
                    </div>
                  </div>
            </Card>
          </div>
        </section>
      </Content>
    </div>
  );
}
