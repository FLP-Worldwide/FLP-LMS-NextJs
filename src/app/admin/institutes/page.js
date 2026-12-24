"use client";

import { useCallback, useEffect, useState } from "react";
import { App, Button, Form, Input, Modal, Select, Space, Switch, Table, Tag, Typography } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import CourseAppConnection from "./CourseAppConnection";

/** Super admin: the schools and coachings on the platform. */
export default function InstitutesPage() {
  return (
    <App>
      <Institutes />
    </App>
  );
}

function Institutes() {
  const { message, modal } = App.useApp();
  const [institutes, setInstitutes] = useState([]);
  const [plans, setPlans] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | {} for a new one | institute
  const [connecting, setConnecting] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/institutes", { params: filters });
      setInstitutes(res.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [filters, message]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api.get("/plans").then((res) => setPlans(res.data.data)).catch(() => {});
  }, []);

  const showLogin = (title, credentials) =>
    modal.success({
      title,
      content: (
        <div className="space-y-2">
          <p>Send this login to the institute. They are asked to choose their own password.</p>
          <div>
            Email: <Typography.Text copyable>{credentials.username}</Typography.Text>
          </div>
          <div>
            Password: <Typography.Text copyable>{credentials.password}</Typography.Text>
          </div>
        </div>
      ),
    });

  const setActive = async (institute, is_active) => {
    try {
      await api.put(`/institutes/${institute.id}`, { name: institute.name, is_active });
      message.success(is_active ? "Institute activated." : "Institute deactivated. Its users can no longer log in.");
      load();
    } catch (error) {
      message.error(apiError(error));
    }
  };

  const resetPassword = (institute) =>
    modal.confirm({
      title: `New password for ${institute.admin.email}?`,
      content: "The current password stops working.",
      okText: "Create new password",
      onOk: async () => {
        try {
          const res = await api.post(`/institutes/${institute.id}/reset-admin-password`);
          showLogin("New password created", res.data.data);
        } catch (error) {
          message.error(apiError(error));
        }
      },
    });

  const columns = [
    {
      title: "Institute",
      render: (_, row) => (
        <>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-gray-500">
            {[row.sid, row.city].filter(Boolean).join(" · ")}
          </div>
        </>
      ),
    },
    { title: "Type", dataIndex: "type", render: (type) => <Tag>{type}</Tag> },
    {
      title: "Admin login",
      render: (_, row) =>
        row.admin ? (
          <>
            <div>{row.admin.email}</div>
            <div className="text-xs text-gray-500">
              {row.admin.last_login_at
                ? `Last login ${new Date(row.admin.last_login_at).toLocaleDateString("en-IN")}`
                : "Never logged in"}
            </div>
          </>
        ) : (
          "—"
        ),
    },
    { title: "Plan", dataIndex: ["plan", "name"], render: (name) => name || "—" },
    { title: "Students", dataIndex: "students_count" },
    { title: "Teachers", dataIndex: "teachers_count" },
    {
      title: "Active",
      render: (_, row) => (
        <Switch
          size="small"
          checked={row.is_active}
          onChange={(checked) =>
            checked
              ? setActive(row, true)
              : modal.confirm({
                  title: `Deactivate ${row.name}?`,
                  content: "Nobody of this institute can log in until you activate it again. No data is deleted.",
                  okText: "Deactivate",
                  onOk: () => setActive(row, false),
                })
          }
        />
      ),
    },
    {
      title: "",
      render: (_, row) => (
        <Space size="small" wrap>
          <Button size="small" onClick={() => setEditing(row)}>
            Edit
          </Button>
          <Button size="small" onClick={() => setConnecting(row)}>
            Course app
          </Button>
          <Button size="small" disabled={!row.admin?.email} onClick={() => resetPassword(row)}>
            Reset password
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Schools &amp; Coaching</h2>
        <Space wrap>
          <Input.Search
            placeholder="Search by name"
            allowClear
            onSearch={(search) => setFilters((f) => ({ ...f, search: search || undefined }))}
          />
          <Select
            className="w-36"
            placeholder="All types"
            allowClear
            onChange={(type) => setFilters((f) => ({ ...f, type }))}
            options={[
              { value: "school", label: "School" },
              { value: "coaching", label: "Coaching" },
            ]}
          />
          <Button type="primary" onClick={() => setEditing({})}>
            Add institute
          </Button>
        </Space>
      </div>

      <Table rowKey="id" columns={columns} dataSource={institutes} loading={loading} scroll={{ x: true }} />

      {editing && (
        <InstituteForm
          institute={editing}
          plans={plans}
          onClose={() => setEditing(null)}
          onSaved={(data) => {
            setEditing(null);
            load();
            if (data.credentials) showLogin(`${data.name} created`, data.credentials);
          }}
        />
      )}
      {connecting && <CourseAppConnection institute={connecting} onClose={() => setConnecting(null)} />}
    </div>
  );
}

function InstituteForm({ institute, plans, onClose, onSaved }) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const isNew = !institute.id;

  const save = async (values) => {
    setSaving(true);
    try {
      const res = isNew
        ? await api.post("/institutes", values)
        : await api.put(`/institutes/${institute.id}`, values);
      message.success(res.data.message);
      onSaved(res.data.data);
    } catch (error) {
      message.error(apiError(error));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={isNew ? "Add institute" : `Edit ${institute.name}`}
      okText={isNew ? "Create" : "Save"}
      onOk={form.submit}
      onCancel={onClose}
      confirmLoading={saving}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        initialValues={isNew ? { type: "coaching" } : { ...institute, plan_id: institute.plan?.id }}
      >
        <Form.Item name="name" label="Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        {isNew && (
          <>
            <Form.Item name="type" label="Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: "school", label: "School" },
                  { value: "coaching", label: "Coaching" },
                ]}
              />
            </Form.Item>
            <div className="grid grid-cols-2 gap-x-3">
              <Form.Item name="admin_name" label="Admin name" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="admin_email" label="Admin email (login)" rules={[{ required: true, type: "email" }]}>
                <Input />
              </Form.Item>
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item name="email" label="Contact email" rules={[{ type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Phone">
            <Input />
          </Form.Item>
          <Form.Item name="city" label="City">
            <Input />
          </Form.Item>
          <Form.Item name="state" label="State">
            <Input />
          </Form.Item>
        </div>
        <Form.Item name="address" label="Address">
          <Input />
        </Form.Item>
        <Form.Item name="plan_id" label="Plan">
          <Select placeholder="Free" options={plans.map((plan) => ({ value: plan.id, label: plan.name }))} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
