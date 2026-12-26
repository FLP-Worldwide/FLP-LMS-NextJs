"use client";

import { useEffect, useState } from "react";
import { Button, Input } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

const WAIT_SECONDS = 60; // before a code can be asked for again

/** First the mobile number, then the code that was sent to it on WhatsApp. */
export default function WhatsAppLogin({ busy, onLogin, onProblem }) {
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState(null);
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const send = async () => {
    setSending(true);
    onProblem(null);
    try {
      const res = await api.post("/login/code", { phone });
      setSentTo(res.data.data.phone);
      setCode("");
      setWait(WAIT_SECONDS);
    } catch (error) {
      onProblem(apiError(error));
    } finally {
      setSending(false);
    }
  };

  const typeCode = (text) => {
    const digits = text.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (digits.length === 6 && digits !== code && !busy) onLogin({ phone: sentTo, code: digits });
  };

  if (!sentTo) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
          Mobile number
          <Input
            size="large"
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <Button type="primary" size="large" htmlType="submit" block loading={sending} disabled={!phone.trim()}>
          Send code on WhatsApp
        </Button>
        <p className="text-center text-sm text-zinc-500">Use the number that your school or coaching has saved for you.</p>
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onLogin({ phone: sentTo, code });
      }}
      className="flex flex-col gap-4"
    >
      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        Code sent to {sentTo} on WhatsApp
        <Input
          size="large"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="6 digits"
          autoFocus
          value={code}
          onChange={(e) => typeCode(e.target.value)}
          className="!tracking-[0.4em]"
        />
      </label>
      <Button type="primary" size="large" htmlType="submit" block loading={busy} disabled={code.length !== 6}>
        Log in
      </Button>
      <div className="flex flex-wrap justify-between">
        <Button
          type="link"
          className="!px-0"
          onClick={() => {
            setSentTo(null);
            onProblem(null);
          }}
        >
          Change number
        </Button>
        <Button type="link" className="!px-0" disabled={wait > 0} loading={sending} onClick={send}>
          {wait > 0 ? `Send again in ${wait} s` : "Send again"}
        </Button>
      </div>
    </form>
  );
}
