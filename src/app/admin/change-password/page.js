"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button, Form, Input, message } from "antd";
import { useAdmin } from "@/context/AdminContext";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

export default function ChangePasswordPage() {
  const { setMe } = useAdmin();
  const { update } = useSession();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [toast, holder] = message.useMessage();

  const save = async (values) => {
    setSaving(true);
    try {
      const res = await api.put("/me/password", values);
      // The new password ends all other logins; this one goes on with the token that came with the answer.
      await update({ accessToken: res.data.data.access_token });
      setMe((me) => ({ ...me, must_change_password: false }));
      form.resetFields();
      toast.success(res.data.message);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      {holder}
      <h2 className="text-xl font-semibold mb-4">Change password</h2>

      <Form form={form} layout="vertical" onFinish={save} className="max-w-sm">
        <Form.Item name="current_password" label="Current password" rules={[{ required: true }]}>
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Form.Item
          name="password"
          label="New password"
          rules={[{ required: true }, { min: 8, message: "Use at least 8 characters." }]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="password_confirmation"
          label="New password again"
          dependencies={["password"]}
          rules={[
            { required: true },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue("password")
                  ? Promise.resolve()
                  : Promise.reject(new Error("The passwords are not the same.")),
            }),
          ]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={saving}>
          Change password
        </Button>
      </Form>
    </div>
  );
}
