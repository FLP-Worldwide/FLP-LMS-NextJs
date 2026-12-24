"use client";

import { Form, Input, Select } from "antd";
import ChannelCard from "./ChannelCard";

const PROVIDERS = {
  zoho: {
    label: "Zoho Mail",
    host: "smtppro.zoho.in",
    hint: "Use an app password: accounts.zoho.in → Security → App passwords. For a free @zohomail.in address the server is smtp.zoho.in.",
  },
  gmail: {
    label: "Gmail / Google Workspace",
    host: "smtp.gmail.com",
    hint: "Use an app password: Google Account → Security → 2-Step Verification → App passwords.",
  },
  other: { label: "Other mail server (SMTP)", host: "", hint: "Your email provider gives you these details." },
};

export default function EmailChannel({ saved, instituteName, myEmail, reload }) {
  const [form] = Form.useForm();
  const provider = Form.useWatch("provider", form) || saved?.provider || "zoho";

  const defaults = {
    provider: "zoho",
    host: PROVIDERS.zoho.host,
    port: 465,
    username: "",
    from_address: "",
    from_name: instituteName,
    is_active: true,
  };

  const fields = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
      <Form.Item name="provider" label="Provider" extra={PROVIDERS[provider].hint}>
        <Select
          options={Object.entries(PROVIDERS).map(([value, { label }]) => ({ value, label }))}
          onChange={(value) => form.setFieldsValue({ host: PROVIDERS[value].host, port: 465 })}
        />
      </Form.Item>
      <div className="grid grid-cols-[1fr_auto] gap-x-3">
        <Form.Item name="host" label="Mail server" rules={[{ required: true }]}>
          <Input placeholder="smtp.example.com" />
        </Form.Item>
        <Form.Item name="port" label="Port" extra="465 or 587">
          <Select className="!w-24" options={[465, 587, 2525].map((port) => ({ value: port, label: port }))} />
        </Form.Item>
      </div>
      <Form.Item name="username" label="Username" rules={[{ required: true }]}>
        <Input
          placeholder="office@yourschool.in"
          autoComplete="off"
          onBlur={(e) => !form.getFieldValue("from_address") && form.setFieldValue("from_address", e.target.value)}
        />
      </Form.Item>
      <Form.Item name="password" label="App password" rules={[{ required: !saved }]}>
        <Input.Password autoComplete="new-password" placeholder={saved ? "Saved. Type only to change it" : ""} />
      </Form.Item>
      <Form.Item name="from_address" label="Sender address" rules={[{ required: true, type: "email" }]}>
        <Input />
      </Form.Item>
      <Form.Item name="from_name" label="Sender name" rules={[{ required: true }]}>
        <Input maxLength={100} />
      </Form.Item>
    </div>
  );

  return (
    <ChannelCard
      channel="email"
      title="Email"
      hint="New staff and teachers get their login and first password from this address."
      saved={saved}
      form={form}
      defaults={defaults}
      fields={fields}
      test={{ placeholder: "you@example.com", defaults: { to: myEmail } }}
      reload={reload}
    />
  );
}
