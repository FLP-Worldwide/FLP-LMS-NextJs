"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input, Select, Spin, Switch } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { showLogin } from "./showLogin";

const TEXT_FIELDS = [
  "phone", "email", "designation", "department", "joining_date", "dob", "address", "shift_start", "shift_end",
];

/** Add or edit a teacher or any other staff member. */
export default function StaffForm({ userId }) {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const [form] = Form.useForm();
  const [options, setOptions] = useState(null);
  const [failed, setFailed] = useState(null);
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState({});

  const isNew = !userId;
  const roleId = Form.useWatch("role_id", form);
  const isTeacher = options?.roles.find((r) => r.id === roleId)?.slug === "teacher";

  useEffect(() => {
    Promise.all([
      api.get("/settings/roles"),
      api.get("/classes"),
      api.get("/subjects"),
      userId ? api.get(`/staff/${userId}`) : null,
    ])
      .then(([roles, classes, subjects, staff]) => {
        const member = staff?.data.data;
        setOptions({
          roles: roles.data.data.filter((r) => r.is_active || r.id === member?.role_id),
          classes: classes.data.data || [],
          subjects: subjects.data.data || [],
          member,
        });
      })
      .catch((error) => setFailed(apiError(error)));
  }, [userId]);

  const save = async (values) => {
    setSaving(true);
    try {
      if (isNew) {
        const data = new FormData();
        data.append("role_id", values.role_id);
        data.append("first_name", values.first_name);
        data.append("last_name", values.last_name || "");
        data.append("marks_attendance", values.marks_attendance ? "1" : "0");
        TEXT_FIELDS.forEach((field) => values[field] && data.append(field, values[field]));
        if (isTeacher) {
          (values.class_room_ids || []).forEach((id) => data.append("class_room_ids[]", id));
          (values.subject_ids || []).forEach((id) => data.append("subject_ids[]", id));
        }
        Object.entries(files).forEach(([name, file]) => file && data.append(name, file));

        const res = await api.post("/staff/create", data);
        router.push("/admin/staff");
        showLogin(modal, `${values.first_name} was added`, res.data.login);
      } else {
        const { role_id, dob, class_room_ids, subject_ids, ...rest } = values;
        const body = { ...rest, shift_start: values.shift_start || null, shift_end: values.shift_end || null };
        await api.put(`/staff/${userId}`, isTeacher ? { ...body, class_room_ids, subject_ids } : body);
        message.success("Saved.");
        router.push("/admin/staff");
      }
    } catch (error) {
      message.error(apiError(error), 6);
      setSaving(false);
    }
  };

  if (failed) return <div className="p-6 text-red-600">{failed}</div>;
  if (!options) return <Spin className="p-10" />;

  const toOptions = (rows) => rows.map((row) => ({ value: row.id, label: row.name }));

  return (
    <div className="p-6 max-w-5xl">
      <h2 className="text-xl font-semibold">{isNew ? "Add staff" : "Edit staff"}</h2>
      {isNew && (
        <p className="text-sm text-gray-500 mb-4">
          They get a login by email with a first password, and choose their own after logging in.
        </p>
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        scrollToFirstError
        className="bg-white border border-gray-200 rounded-xl !p-6"
        initialValues={
          options.member || {
            role_id: options.roles.find((r) => r.slug === "teacher")?.id,
            marks_attendance: true,
          }
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item
            name="role_id"
            label="Role"
            rules={[{ required: true }]}
            extra={isNew ? "Missing a role? Add it under Staff → Roles." : "The role cannot be changed later."}
          >
            <Select disabled={!isNew} options={toOptions(options.roles)} />
          </Form.Item>
          <Form.Item name="first_name" label="First name" rules={[{ required: true }]}>
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item name="last_name" label="Last name">
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item name="email" label="Email (login)" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Mobile number" extra="Attendance reminders go here by WhatsApp." rules={[{ required: true }]}>
            <Input maxLength={20} inputMode="tel" />
          </Form.Item>
          <Form.Item name="designation" label="Designation">
            <Input maxLength={100} placeholder={isTeacher ? "Physics teacher" : "Front office"} />
          </Form.Item>
          {isTeacher && (
            <Form.Item name="department" label="Department">
              <Input maxLength={100} placeholder="Science" />
            </Form.Item>
          )}
          <Form.Item name="joining_date" label="Joining date" extra="Salary is calculated from this day.">
            <Input type="date" />
          </Form.Item>
          {isNew && isTeacher && (
            <Form.Item name="dob" label="Date of birth">
              <Input type="date" />
            </Form.Item>
          )}
          {isTeacher && (
            <>
              <Form.Item name="class_room_ids" label="Classes">
                <Select mode="multiple" optionFilterProp="label" options={toOptions(options.classes)} />
              </Form.Item>
              <Form.Item name="subject_ids" label="Subjects">
                <Select mode="multiple" optionFilterProp="label" options={toOptions(options.subjects)} />
              </Form.Item>
            </>
          )}
          <Form.Item name="address" label="Address" className="md:col-span-2">
            <Input maxLength={500} />
          </Form.Item>
        </div>

        <h3 className="font-semibold mt-2 mb-3">Attendance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item name="marks_attendance" label="Marks own attendance" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="shift_start" label="Works from" extra="Only if different from the institute's hours.">
            <Input type="time" />
          </Form.Item>
          <Form.Item name="shift_end" label="Works until">
            <Input type="time" />
          </Form.Item>
        </div>

        {isNew && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
            {[["document1", "ID card (optional)"], ["document2", "Other document (optional)"]].map(([name, label]) => (
              <Form.Item key={name} label={label} extra="PDF or photo, up to 2 MB">
                <input
                  type="file"
                  className="w-full"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFiles((all) => ({ ...all, [name]: e.target.files[0] }))}
                />
              </Form.Item>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button onClick={() => router.push("/admin/staff")}>Cancel</Button>
          <Button type="primary" htmlType="submit" loading={saving}>
            {isNew ? "Add staff" : "Save"}
          </Button>
        </div>
      </Form>
    </div>
  );
}
