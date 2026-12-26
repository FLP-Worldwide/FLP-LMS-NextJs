"use client";

import { Form, Input, Select, Typography } from "antd";
import ChannelCard from "./ChannelCard";

/* WhatsApp only delivers texts it approved before. The values are filled in by the API in this order. */
const UTILITY_TEMPLATES = {
  attendance: {
    label: "Attendance marked (to the admin)",
    text: (v) => `Attendance: ${v("name", 1)} was marked ${v("status", 2)} on ${v("time", 3)} at ${v("place", 4)}. If this is not true, mark it as fake in the panel.`,
  },
  reminder: {
    label: "Attendance reminder (to staff)",
    text: (v) => `Hello ${v("name", 1)}, your attendance at ${v("institute", 2)} for ${v("date", 3)} is not marked yet. Please mark it when you are at the office.`,
  },
};

const TEST_OPTIONS = [
  ...Object.entries(UTILITY_TEMPLATES).map(([value, { label }]) => ({ value, label })),
  { value: "login_code", label: "Login code" },
];

const DEFAULTS = {
  provider: "zoho",
  region: "in",
  language: "en",
  from: "",
  phone_number_id: "",
  attendance_template: "staff_attendance",
  reminder_template: "attendance_reminder",
  login_code_template: "login_code",
  is_active: true,
};

export default function WhatsAppChannel({ saved, reload }) {
  const [form] = Form.useForm();
  const provider = Form.useWatch("provider", form) || saved?.provider || DEFAULTS.provider;
  const value = provider === "zoho" ? (name) => `{{${name}}}` : (_, number) => `{{${number}}}`;
  const sameProvider = saved?.provider === provider;
  const keep = sameProvider ? "Saved. Type only to change it" : "";

  const fields = (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
        <Form.Item name="provider" label="Provider">
          <Select
            options={[
              { value: "zoho", label: "Zoho CPaaS" },
              { value: "meta", label: "WhatsApp Cloud API (Meta)" },
            ]}
          />
        </Form.Item>
        {provider === "zoho" ? (
          <>
            <Form.Item name="region" label="Zoho account in">
              <Select options={[{ value: "in", label: "India (zoho.in)" }, { value: "com", label: "Global (zoho.com)" }]} />
            </Form.Item>
            <Form.Item name="from" label="WhatsApp sender number" extra="As it is shown in Zoho, with country code." rules={[{ required: true }]}>
              <Input placeholder="919876543210" />
            </Form.Item>
            <Form.Item name="api_key" label="WhatsApp API key" extra="Zoho CPaaS → Agents → your agent → API setup." rules={[{ required: !sameProvider }]}>
              <Input.Password autoComplete="new-password" placeholder={keep} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item name="language" label="Template language" extra="As approved, for example en or en_US." rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="phone_number_id" label="Phone number ID" extra="The ID, not the number itself." rules={[{ required: true, pattern: /^\d+$/, message: "Only digits" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="access_token" label="Access token" extra="A permanent token of a system user." rules={[{ required: !sameProvider }]}>
              <Input.Password autoComplete="new-password" placeholder={keep} />
            </Form.Item>
          </>
        )}
      </div>

      <h4 className="font-medium">Message templates</h4>
      <p className="text-sm text-gray-500 mb-3">
        Create these two as &quot;Utility&quot; templates in {provider === "zoho" ? "Zoho" : "WhatsApp Manager"} and wait until
        WhatsApp approves them. Then enter their names here.
      </p>
      {Object.entries(UTILITY_TEMPLATES).map(([key, template]) => (
        <Form.Item
          key={key}
          name={`${key}_template`}
          label={template.label}
          extra={
            <Typography.Paragraph copyable className="!text-xs !text-gray-600 !mt-1 !mb-0">
              {template.text(value)}
            </Typography.Paragraph>
          }
        >
          <Input />
        </Form.Item>
      ))}
      <Form.Item
        name="login_code_template"
        label="Login code (to staff who log in with WhatsApp)"
        extra={
          <>
            Create this one as an &quot;Authentication&quot; template with a &quot;Copy code&quot; button. WhatsApp writes the text
            itself, for example &quot;123456 is your verification code.&quot; Leave it empty if staff should only log in with their
            email.
          </>
        }
      >
        <Input />
      </Form.Item>
    </>
  );

  return (
    <ChannelCard
      channel="whatsapp"
      title="WhatsApp"
      hint="Tells the admin when staff mark their attendance, reminds staff who have not, and sends login codes."
      saved={saved}
      form={form}
      // An account that was saved before login codes existed has no such template yet.
      defaults={saved ? { ...DEFAULTS, login_code_template: "" } : DEFAULTS}
      fields={fields}
      test={{
        placeholder: "9876543210",
        defaults: { template: "attendance" },
        extra: (
          <Form.Item name="template">
            <Select className="!w-56" options={TEST_OPTIONS} />
          </Form.Item>
        ),
      }}
      reload={reload}
    />
  );
}
