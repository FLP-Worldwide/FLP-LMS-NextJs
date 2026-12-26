"use client";

import { useState } from "react";
import { Button, Input } from "antd";

export default function EmailLogin({ busy, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = (event) => {
    event.preventDefault();
    onLogin({ email: email.trim(), password });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        Email
        <Input
          size="large"
          type="email"
          name="email"
          autoComplete="username"
          autoCapitalize="none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        Password
        <Input.Password
          size="large"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <Button type="primary" size="large" htmlType="submit" block loading={busy} disabled={!email || !password}>
        Log in
      </Button>
      <p className="text-center text-sm text-zinc-500">
        Forgot your password? Ask your admin to send your login again.
      </p>
    </form>
  );
}
