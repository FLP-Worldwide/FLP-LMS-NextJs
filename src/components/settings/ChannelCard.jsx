"use client";

import { useState } from "react";
import { App, Button, Form, Input, Switch, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

/** The parts email and WhatsApp have in common: save, switch on and off, test, remove. */
export default function ChannelCard({ channel, title, hint, saved, form, defaults, fields, test, reload }) {
  const { message, modal } = App.useApp();
  const [busy, setBusy] = useState(null);

  const run = async (name, call) => {
    setBusy(name);
    try {
      const res = await call();
      message.success(res.data.message, 5);
      return true;
    } catch (error) {
      message.error(apiError(error), 8);
      return false;
    } finally {
      setBusy(null);
      reload(); // also shows a failed test under "Last messages"
    }
  };

  const save = async (values) => {
    if (await run("save", () => api.put(`/message-channels/${channel}`, values))) {
      form.resetFields(["password", "access_token", "api_key"]);
    }
  };

  const remove = () =>
    modal.confirm({
      title: `Remove the ${title} account?`,
      content: "Messages are no longer sent from it.",
      okText: "Remove",
      okButtonProps: { danger: true },
      onOk: async () => {
        if (await run("remove", () => api.delete(`/message-channels/${channel}`))) form.setFieldsValue(defaults);
      },
    });

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center gap-3">
        <h3 className="font-semibold">{title}</h3>
        {saved ? saved.is_active ? <Tag color="green">On</Tag> : <Tag>Off</Tag> : <Tag>Not set up</Tag>}
      </div>
      <p className="text-sm text-gray-500 mb-4">{hint}</p>

      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        autoComplete="off"
        initialValues={saved ? { ...defaults, provider: saved.provider, is_active: saved.is_active, ...saved.config } : defaults}
      >
        {fields}
        <Form.Item name="is_active" label="Use this account" valuePropName="checked">
          <Switch />
        </Form.Item>
        <div className="flex gap-2">
          <Button type="primary" htmlType="submit" loading={busy === "save"}>
            Save
          </Button>
          {saved && (
            <Button danger loading={busy === "remove"} onClick={remove}>
              Remove
            </Button>
          )}
        </div>
      </Form>

      {saved?.is_active && (
        <Form
          layout="inline"
          className="!mt-6 !pt-4 border-t border-gray-100 gap-y-2"
          initialValues={test.defaults}
          onFinish={(values) => run("test", () => api.post(`/message-channels/${channel}/test`, values))}
        >
          <Form.Item name="to" label="Send a test to" rules={[{ required: true, message: "Enter who gets the test" }]}>
            <Input placeholder={test.placeholder} />
          </Form.Item>
          {test.extra}
          <Button htmlType="submit" loading={busy === "test"}>
            Send test
          </Button>
        </Form>
      )}
    </section>
  );
}
