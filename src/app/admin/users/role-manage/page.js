"use client";

import { useCallback, useEffect, useState } from "react";
import { App, Button, Form, Input, Modal, Select, Space, Switch, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

const BUILT_IN = {
  admin: "Everything",
  teacher: "Own classes, attendance, assignments and study material",
  accountant: "Fees, income and expenses, payroll, inventory and assets",
  counsellor: "Enquiries, and looking up students and batches",
  driver: "Own attendance and profile",
};

const ACCESS = [
  { value: "none", label: "Only own attendance and profile" },
  { value: "accountant", label: "Like an accountant: fees, expenses, payroll, inventory" },
  { value: "counsellor", label: "Like a counsellor: enquiries, students (view)" },
];

export default function RolesPage() {
  return (
    <App>
      <Roles />
    </App>
  );
}

function Roles() {
  const { message, modal } = App.useApp();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | {} for a new one | role

  const load = useCallback(async () => {
    try {
      const res = await api.get("/settings/roles");
      setRoles(res.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = (role) =>
    modal.confirm({
      title: `Delete the role ${role.name}?`,
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/settings/roles/${role.id}`);
          load();
        } catch (error) {
          message.error(apiError(error), 5);
        }
      },
    });

  const columns = [
    { title: "Role", dataIndex: "name", render: (name) => <span className="font-medium">{name}</span> },
    {
      title: "Can open",
      render: (_, role) => BUILT_IN[role.slug] || ACCESS.find((a) => a.value === (role.access_role || "none")).label,
    },
    { title: "Status", render: (_, role) => (role.is_active ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>) },
    {
      title: "",
      align: "right",
      render: (_, role) => (
        <Space>
          <Button size="small" onClick={() => setEditing(role)}>
            Edit
          </Button>
          {!BUILT_IN[role.slug] && (
            <Button size="small" danger onClick={() => remove(role)}>
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Roles</h2>
          <p className="text-sm text-gray-500">What kinds of staff you have, and what each can open.</p>
        </div>
        <Button type="primary" onClick={() => setEditing({})}>
          Add role
        </Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={roles} loading={loading} pagination={false} scroll={{ x: true }} />

      {editing && (
        <RoleForm
          role={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function RoleForm({ role, onClose, onSaved }) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const isNew = !role.id;
  const isBuiltIn = Boolean(BUILT_IN[role.slug]);

  const save = async ({ access, ...values }) => {
    const body = isBuiltIn ? values : { ...values, access_role: access === "none" ? null : access };

    setSaving(true);
    try {
      const res = isNew ? await api.post("/settings/roles", body) : await api.put(`/settings/roles/${role.id}`, body);
      message.success(res.data.message);
      onSaved();
    } catch (error) {
      message.error(apiError(error), 5);
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={isNew ? "Add role" : `Edit ${role.name}`}
      okText="Save"
      onOk={form.submit}
      onCancel={onClose}
      confirmLoading={saving}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        initialValues={isNew ? { access: "none" } : { ...role, is_active: Boolean(role.is_active), access: role.access_role || "none" }}
      >
        <Form.Item name="name" label="Name" rules={[{ required: true }]}>
          <Input maxLength={100} placeholder="Receptionist" />
        </Form.Item>
        {!isBuiltIn && (
          <Form.Item name="access" label="Can open">
            <Select options={ACCESS} />
          </Form.Item>
        )}
        {!isNew && (
          <Form.Item name="is_active" label="Active" valuePropName="checked" extra="Inactive roles are not offered for new staff.">
            <Switch />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
