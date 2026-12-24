"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Alert, App, Button, Input, Space, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { ATTENDANCE_STATUS, formatTime, VERIFICATION } from "@/lib/attendance";
import { mapUrl } from "@/lib/location";

/** Who marked their attendance, from where, and whether the admin believes it. */
export default function CheckInsPage() {
  return (
    <App>
      <CheckIns />
    </App>
  );
}

function CheckIns() {
  const { message, modal } = App.useApp();
  const [date, setDate] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/staff-check-ins", { params: date ? { date } : {} });
      setData(res.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [date, message]);

  useEffect(() => {
    load();
  }, [load]);

  const verify = async (row, verification) => {
    try {
      const res = await api.put(`/staff-check-ins/${row.attendance.id}`, { verification });
      message.success(res.data.message);
      load();
    } catch (error) {
      message.error(apiError(error));
    }
  };

  const reject = (row) =>
    modal.confirm({
      title: `Was the attendance of ${row.name} fake?`,
      content: "The day then counts as absent, also for the salary. You can confirm it later if this was a mistake.",
      okText: "Mark as fake",
      okButtonProps: { danger: true },
      onOk: () => verify(row, "rejected"),
    });

  const columns = [
    {
      title: "Name",
      render: (_, row) => (
        <>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-gray-500">{[row.designation, row.phone].filter(Boolean).join(" · ")}</div>
        </>
      ),
    },
    {
      title: "Status",
      render: (_, { attendance }) =>
        attendance ? (
          <Tag color={ATTENDANCE_STATUS[attendance.status]?.color}>{ATTENDANCE_STATUS[attendance.status]?.label}</Tag>
        ) : (
          <span className="text-gray-400">Not marked</span>
        ),
    },
    {
      title: "In – out",
      render: (_, { attendance }) =>
        attendance?.check_in_at && `${formatTime(attendance.check_in_at)} – ${formatTime(attendance.check_out_at)}`,
    },
    {
      title: "Marked from",
      render: (_, { attendance: a }) => {
        if (!a) return null;
        if (!a.check_in_at) return <span className="text-gray-400">Entered by admin</span>;

        return (
          <>
            <div>{a.check_in_place}</div>
            <div className="text-xs text-gray-500">
              {a.check_in_via === "network"
                ? "Office network"
                : `GPS, ${a.check_in_distance} m from the office (± ${a.check_in_accuracy} m)`}
              {a.check_in_latitude !== null && (
                <>
                  {" · "}
                  <a href={mapUrl(a.check_in_latitude, a.check_in_longitude)} target="_blank" rel="noreferrer">
                    Map
                  </a>
                </>
              )}
            </div>
          </>
        );
      },
    },
    {
      title: "Checked",
      render: (_, { attendance: a }) =>
        a?.verification && <Tag color={VERIFICATION[a.verification].color}>{VERIFICATION[a.verification].label}</Tag>,
    },
    {
      title: "",
      align: "right",
      render: (_, row) =>
        row.attendance?.check_in_at && (
          <Space>
            <Button size="small" disabled={row.attendance.verification === "verified"} onClick={() => verify(row, "verified")}>
              Confirm
            </Button>
            <Button size="small" danger disabled={row.attendance.verification === "rejected"} onClick={() => reject(row)}>
              Fake
            </Button>
          </Space>
        ),
    },
  ];

  const marked = data?.staff.filter((row) => row.attendance).length;

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Staff check-ins</h2>
          <p className="text-sm text-gray-500">
            {data && `${marked} of ${data.staff.length} marked${data.is_day_off ? " · day off" : ""}`}
          </p>
        </div>
        <Input type="date" className="!w-44" value={date || data?.date || ""} onChange={(e) => setDate(e.target.value)} />
      </div>

      {data && !data.is_enabled && (
        <Alert
          type="info"
          showIcon
          title={
            <>
              Staff cannot mark their own attendance yet.{" "}
              <Link href="/admin/settings/attendance">Set up the office location or Wi-Fi</Link>
            </>
          }
        />
      )}

      <Table rowKey="user_id" columns={columns} dataSource={data?.staff} loading={loading} scroll={{ x: true }} />
    </div>
  );
}
