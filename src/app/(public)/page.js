"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Segmented, Spin } from "antd";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import EmailLogin from "@/components/login/EmailLogin";
import WhatsAppLogin from "@/components/login/WhatsAppLogin";
import { homePath } from "@/lib/access";
import { apiError } from "@/lib/apiError";
import { keepSentCode, sentCode } from "@/lib/sentCode";
import { api } from "@/utils/api";

export default function LoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [way, setWay] = useState(() => (sentCode() ? "whatsapp" : "email"));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const loggedIn = status === "authenticated" && Boolean(session?.accessToken);
  const opening = useRef(false);
  const [logins, setLogins] = useState(0); // tries again when opening the panel failed before

  // Also when somebody comes back who is still logged in
  useEffect(() => {
    if (!loggedIn || opening.current) return;
    opening.current = true;

    const open = async () => {
      try {
        const { data } = await api.get("/me");

        if (data.data.role === "student") {
          await signOut({ redirect: false });
          setProblem("This account has no access to the panel.");
        } else {
          router.replace(homePath(data.data));
          return;
        }
      } catch (error) {
        setProblem(apiError(error));
      }
      opening.current = false;
      setBusy(false);
    };

    open();
  }, [loggedIn, logins, router]);

  const logIn = async (credentials) => {
    setBusy(true);
    setProblem(null);
    const res = await signIn("credentials", { ...credentials, redirect: false });

    if (res?.ok) {
      keepSentCode(null);
      setLogins((n) => n + 1);
    } else {
      setBusy(false);
      setProblem(res?.error === "Invalid credentials" ? "The email or password is wrong." : res?.error || "Login failed. Please try again.");
    }
  };

  // Not the form for a moment, when the person is already logged in
  const waiting = status === "loading" || (loggedIn && !problem);

  return (
    <main className="bg-gradient-to-b from-blue-50 to-white min-h-[calc(100dvh-7rem)] flex items-center">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 lg:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <section className="order-2 lg:order-1 space-y-4 lg:space-y-6 max-lg:text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold leading-tight">Smart School Management System</h1>
          <p className="lg:text-lg text-zinc-600 max-w-xl max-lg:mx-auto">
            Manage students, fees, staff, attendance and classes in one place, on your computer or your phone.
          </p>
        </section>

        <section className="order-1 lg:order-2 w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg border border-zinc-100 p-5 sm:p-8">
          <h2 className="text-2xl font-semibold">Log in</h2>
          <p className="text-sm text-zinc-500 mb-5">For admins, teachers and staff</p>

          {waiting && !busy ? (
            <div className="py-16 text-center">
              <Spin />
            </div>
          ) : (
            <>
              <Segmented
                block
                size="large"
                className="!mb-5"
                value={way}
                disabled={busy}
                onChange={(next) => {
                  setWay(next);
                  setProblem(null);
                }}
                options={[
                  { value: "email", label: "Email" },
                  { value: "whatsapp", label: "WhatsApp code" },
                ]}
              />
              {problem && <Alert type="error" showIcon className="!mb-4" title={problem} />}
              {way === "email" ? (
                <EmailLogin busy={busy} onLogin={logIn} />
              ) : (
                <WhatsAppLogin busy={busy} onLogin={logIn} onProblem={setProblem} />
              )}
            </>
          )}

          <p className="mt-6 pt-4 border-t border-zinc-100 text-center text-sm text-zinc-500">
            New school or coaching? Your account is created by FLP. Please contact us.
          </p>
        </section>
      </div>
    </main>
  );
}
