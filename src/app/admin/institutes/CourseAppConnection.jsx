"use client";

import { useEffect, useState } from "react";
import { App, Button, Form, Input, Modal, Popconfirm, Spin, Switch } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

/** Address and key of the institute's own course app. The key is never shown again. */
export default function CourseAppConnection({ institute, onClose }) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [connection, setConnection] = useState(undefined); // undefined = loading, null = none
  const [saving, setSaving] = useState(false);
  const url = `/institutes/${institute.id}/course-app`;

  useEffect(() => {
    api
      .get(url)
      .then((res) => setConnection(res.data.data))
      .catch((error) => {
        message.error(apiError(error));
        onClose();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the institute changes
  }, [url]);

  const run = async (call) => {
    setSaving(true);
    try {
      const res = await call();
      message.success(res.data.message);
      onClose();
    } catch (error) {
      message.error(apiError(error));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={`Course app of ${institute.name}`}
      onCancel={onClose}
      footer={[
        connection && (
          <Popconfirm
            key="remove"
            title="Disconnect the course app?"
            description="Teachers and students keep their access in the app, but it can no longer be managed here."
            onConfirm={() => run(() => api.delete(url))}
          >
            <Button danger className="float-left">
              Disconnect
            </Button>
          </Popconfirm>
        ),
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="save" type="primary" loading={saving} disabled={connection === undefined} onClick={form.submit}>
          {connection ? "Save" : "Connect"}
        </Button>,
      ]}
    >
      {connection === undefined ? (
        <Spin />
      ) : (
        <Form
          form={form}
          layout="vertical"
          initialValues={connection || { is_active: true }}
          onFinish={(values) => run(() => api.put(url, values))}
        >
          <p className="text-sm text-gray-500 mb-4">
            The course app is a separate product. Once connected, the admins of this institute manage its courses,
            teachers and students from their own panel.
          </p>
          <Form.Item name="base_url" label="Address of the course app API" rules={[{ required: true, type: "url" }]}>
            <Input placeholder="https://api.example.com" />
          </Form.Item>
          <Form.Item
            name="api_key"
            label="Integration key"
            rules={[{ required: !connection }]}
            extra={connection ? "Leave empty to keep the saved key." : "Created on the course app server."}
          >
            <Input.Password autoComplete="off" />
          </Form.Item>
          <Form.Item name="is_active" label="Switched on" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}
