"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Form, Input, message, Spin } from "antd";
import { useAdmin } from "@/context/AdminContext";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { sameNumber } from "@/lib/phone";

export default function ProfilePage() {
  const { setMe } = useAdmin();
  const [form] = Form.useForm();
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, holder] = message.useMessage();
  const email = Form.useWatch("email", form);
  const phone = Form.useWatch("phone", form);

  useEffect(() => {
    api
      .get("/me/profile")
      .then((res) => setProfile(res.data.data))
      .catch((error) => setFailed(apiError(error)));
  }, []);

  const save = async (values) => {
    setSaving(true);
    try {
      const res = await api.put("/me/profile", values);
      setProfile(res.data.data);
      setMe((me) => ({ ...me, name: res.data.data.name, email: res.data.data.email }));
      form.resetFields(["current_password"]);
      toast.success(res.data.message);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  if (failed) return <div className="p-6 text-red-600">{failed}</div>;
  if (!profile) return <Spin className="p-10" />;

  // Both can be used to log in, so changing one needs the password.
  const newLogin =
    (email !== undefined && email !== profile.email) || (phone !== undefined && !sameNumber(phone, profile.phone));

  const facts = [
    ["Role", profile.role],
    ["Designation", profile.designation],
    ["Department", profile.department],
    ["Joined", profile.joining_date && new Date(profile.joining_date).toLocaleDateString("en-IN")],
  ].filter(([, value]) => value);

  return (
    <div className="p-6 max-w-2xl">
      {holder}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold">My profile</h2>
        <Link href="/admin/change-password">
          <Button>Change password</Button>
        </Link>
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white border border-gray-200 rounded-xl p-4 mb-4 text-sm">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-gray-500">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        initialValues={profile}
        className="bg-white border border-gray-200 rounded-xl !p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input maxLength={200} autoComplete="name" />
          </Form.Item>
          <Form.Item name="phone" label="Mobile number" extra="For WhatsApp messages, and to log in with a WhatsApp code.">
            <Input maxLength={20} inputMode="tel" autoComplete="tel" />
          </Form.Item>
          <Form.Item name="email" label="Email (login)" rules={[{ required: true, type: "email" }]}>
            <Input autoComplete="email" />
          </Form.Item>
          {newLogin && (
            <Form.Item
              name="current_password"
              label="Current password"
              extra="Needed because you log in with your email or mobile number."
              rules={[{ required: true }]}
            >
              <Input.Password autoComplete="current-password" />
            </Form.Item>
          )}
          <Form.Item name="address" label="Address" className="md:col-span-2">
            <Input maxLength={255} />
          </Form.Item>
        </div>
        <Button type="primary" htmlType="submit" loading={saving}>
          Save
        </Button>
      </Form>
    </div>
  );
}
