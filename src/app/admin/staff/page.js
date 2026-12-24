"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { App, Button, Dropdown, Input, Select, Space, Table, Tag, Typography } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { showLogin } from "@/components/staff/showLogin";

export default function StaffPage() {
  return (
    <App>
      <Staff />
    </App>
  );
}

function Staff() {
  const { message, modal } = App.useApp();
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);
  const [role, setRole] = useState();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const upload = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/staff/all");
      setStaff(res.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    load();
    api.get("/settings/roles").then((res) => setRoles(res.data.data)).catch(() => {});
  }, [load]);

  const roleNames = useMemo(() => Object.fromEntries(roles.map((r) => [r.slug, r.name])), [roles]);

  const shown = staff.filter((person) => {
    const text = [person.name, person.email, person.phone].join(" ").toLowerCase();
    return (!role || person.role === role) && text.includes(search.trim().toLowerCase());
  });

  const sendLogin = (person) =>
    modal.confirm({
      title: `Send the login to ${person.name}?`,
      content: person.credentials?.password
        ? `Their first password is emailed to ${person.email} again.`
        : `They already chose their own password. They get a new one at ${person.email}, and the current one stops working.`,
      okText: "Send login",
      onOk: async () => {
        try {
          const res = await api.post(`/staff/${person.user_id}/send-login`);
          showLogin(modal, `Login of ${person.name}`, res.data.login);
          load();
        } catch (error) {
          message.error(apiError(error), 5);
        }
      },
    });

  const remove = (person) =>
    modal.confirm({
      title: `Delete ${person.name}?`,
      content: "They can no longer log in and disappear from the lists.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.delete(`/staff/${person.user_id}`);
          message.success("Deleted.");
          load();
        } catch (error) {
          message.error(apiError(error), 6);
        }
      },
    });

  const downloadTemplate = async () => {
    try {
      const res = await api.get("/reports/teachers/bulk-template", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      Object.assign(document.createElement("a"), { href: url, download: "teachers.xlsx" }).click();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error(apiError(error, "The file could not be downloaded."));
    }
  };

  const importTeachers = async (event) => {
    const file = event.target.files[0];
    event.target.value = ""; // the same file can be chosen again
    if (!file) return;

    const data = new FormData();
    data.append("file", file);

    try {
      const res = await api.post("/reports/teachers/bulk-upload", data);
      const skipped = res.data.data?.skipped || [];
      modal.info({
        title: res.data.message,
        content: skipped.map((row, i) => (
          <div key={i}>{typeof row === "string" ? row : Object.values(row).join(": ")}</div>
        )),
      });
      load();
    } catch (error) {
      message.error(apiError(error, "The file could not be imported."), 6);
    }
  };

  const columns = [
    {
      title: "Name",
      render: (_, row) => (
        <>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-gray-500">{[row.designation, row.department].filter(Boolean).join(" · ")}</div>
        </>
      ),
    },
    { title: "Role", render: (_, row) => <Tag>{roleNames[row.role] || row.role || row.type}</Tag> },
    {
      title: "Contact",
      render: (_, row) => (
        <>
          <div>{row.email || "—"}</div>
          <div className="text-xs text-gray-500">{row.phone}</div>
        </>
      ),
    },
    {
      title: "Login",
      render: (_, row) => {
        if (!row.credentials) return <span className="text-gray-400">No email</span>;

        return (
          <>
            <div>
              {row.last_login
                ? `Last login ${new Date(row.last_login).toLocaleDateString("en-IN")}`
                : "Never logged in"}
            </div>
            {row.credentials.password && (
              <div className="text-xs text-gray-500">
                First password:{" "}
                <Typography.Text copyable className="!text-xs">
                  {row.credentials.password}
                </Typography.Text>
              </div>
            )}
          </>
        );
      },
    },
    {
      title: "",
      align: "right",
      render: (_, row) =>
        row.user_id && (
          <Space size="small" wrap className="justify-end">
            <Link href={`/admin/users/${row.user_id}`}>
              <Button size="small">Attendance</Button>
            </Link>
            <Link href={`/admin/staff/${row.user_id}/edit`}>
              <Button size="small">Edit</Button>
            </Link>
            <Button size="small" disabled={!row.email} onClick={() => sendLogin(row)}>
              Send login
            </Button>
            <Button size="small" danger onClick={() => remove(row)}>
              Delete
            </Button>
          </Space>
        ),
    },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Teachers &amp; staff</h2>
          <p className="text-sm text-gray-500">Everybody who works here and can log in.</p>
        </div>
        <Space wrap>
          <Input allowClear placeholder="Name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select
            allowClear
            className="w-40"
            placeholder="All roles"
            value={role}
            onChange={setRole}
            options={roles.map((r) => ({ value: r.slug, label: r.name }))}
          />
          <Dropdown
            menu={{
              items: [
                { key: "template", label: "Download Excel template", onClick: downloadTemplate },
                { key: "upload", label: "Upload teachers", onClick: () => upload.current.click() },
              ],
            }}
          >
            <Button>Import teachers</Button>
          </Dropdown>
          <Link href="/admin/staff/create">
            <Button type="primary">Add staff</Button>
          </Link>
        </Space>
      </div>
      <input ref={upload} type="file" accept=".xlsx" className="hidden" onChange={importTeachers} />

      <Table
        rowKey={(row) => `${row.type}-${row.id}`}
        columns={columns}
        dataSource={shown}
        loading={loading}
        scroll={{ x: true }}
      />
    </div>
  );
}
