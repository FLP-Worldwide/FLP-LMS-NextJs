"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, App, Spin, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import EmailChannel from "@/components/settings/EmailChannel";
import WhatsAppChannel from "@/components/settings/WhatsAppChannel";

const KINDS = {
  login: "Login",
  attendance: "Attendance marked",
  reminder: "Attendance reminder",
  attendance_reminder: "Attendance reminder",
  login_code: "Login code",
  test: "Test",
};

/** The institute's own email and WhatsApp accounts. */
export default function MessageSettingsPage() {
  return (
    <App>
      <MessageSettings />
    </App>
  );
}

function MessageSettings() {
  const [channels, setChannels] = useState(null);
  const [logs, setLogs] = useState([]);
  const [failed, setFailed] = useState(null);

  const load = useCallback(
    () =>
      Promise.all([api.get("/message-channels"), api.get("/message-logs")])
        .then(([saved, sent]) => {
          setChannels(saved.data.data);
          setLogs(sent.data.data);
        })
        .catch((error) => setFailed(apiError(error))),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  if (failed) return <div className="p-6 text-red-600">{failed}</div>;
  if (!channels) return <Spin className="p-10" />;

  const columns = [
    { title: "Time", dataIndex: "created_at", render: (time) => new Date(time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) },
    { title: "Message", render: (_, row) => `${KINDS[row.kind] || row.kind} (${row.channel === "email" ? "email" : "WhatsApp"})` },
    { title: "To", dataIndex: "recipient" },
    {
      title: "Result",
      render: (_, row) => (row.sent ? <Tag color="green">Sent</Tag> : <span className="text-red-600">{row.error}</span>),
    },
  ];

  return (
    <div className="p-6 max-w-4xl flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold">Email &amp; WhatsApp</h2>
        <p className="text-sm text-gray-500">
          Messages of your institute are sent from your own accounts. Passwords and keys are stored encrypted and never shown again.
        </p>
      </div>

      {!channels.email && !channels.platform_email && (
        <Alert type="warning" showIcon title="Email is not set up, so new staff do not get their login by email yet." />
      )}

      <EmailChannel
        saved={channels.email}
        instituteName={channels.institute_name}
        myEmail={channels.my_email}
        reload={load}
      />
      <WhatsAppChannel saved={channels.whatsapp} reload={load} />

      <section className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="font-semibold mb-3">Last messages</h3>
        <Table rowKey="id" size="small" columns={columns} dataSource={logs} pagination={{ pageSize: 10 }} scroll={{ x: true }} />
      </section>
    </div>
  );
}
