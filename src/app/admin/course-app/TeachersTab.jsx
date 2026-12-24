"use client";

import { useState } from "react";
import { App, Button, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

export default function TeachersTab({ teachers, loading, reload }) {
  const { message, modal } = App.useApp();
  const [busy, setBusy] = useState(null);

  const run = async (teacher, call) => {
    setBusy(teacher.teacher_id);
    try {
      const res = await call(`/course-app/teachers/${teacher.teacher_id}`);
      message.success(res.data.message, 5);
      await reload();
    } catch (error) {
      message.error(apiError(error), 5);
    } finally {
      setBusy(null);
    }
  };

  const remove = (teacher) =>
    modal.confirm({
      title: `Remove app access of ${teacher.name}?`,
      content: "They can no longer log in there. Their courses and history in the app stay, and so does their record here.",
      okText: "Remove access",
      okButtonProps: { danger: true },
      onOk: () => run(teacher, api.delete),
    });

  const columns = [
    { title: "Teacher", dataIndex: "name" },
    {
      title: "Email",
      render: (_, row) => (
        <>
          {row.email || <span className="text-gray-400">missing</span>}
          {row.login && row.login.toLowerCase() !== row.email?.toLowerCase() && (
            <div className="text-xs text-amber-700">Logs in to the app with {row.login}</div>
          )}
        </>
      ),
    },
    {
      title: "App login",
      render: (_, row) => (row.has_access ? <Tag color="green">Yes</Tag> : <Tag>No</Tag>),
    },
    {
      title: "",
      align: "right",
      render: (_, row) =>
        row.has_access ? (
          <Button size="small" danger loading={busy === row.teacher_id} onClick={() => remove(row)}>
            Remove access
          </Button>
        ) : (
          <Button
            size="small"
            type="primary"
            loading={busy === row.teacher_id}
            disabled={!row.email}
            onClick={() => run(row, api.post)}
          >
            Give access
          </Button>
        ),
    },
  ];

  return (
    <>
      <p className="text-sm text-gray-500 mb-3">
        Teachers log in to the app&apos;s teacher panel with their email. The app sends them the login details.
      </p>
      <Table rowKey="teacher_id" columns={columns} dataSource={teachers} loading={loading} scroll={{ x: true }} />
    </>
  );
}
