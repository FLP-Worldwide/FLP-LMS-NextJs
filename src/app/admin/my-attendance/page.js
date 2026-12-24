"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Input, Spin, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { ATTENDANCE_STATUS, formatTime, VERIFICATION } from "@/lib/attendance";
import { currentPosition } from "@/lib/location";

export default function MyAttendancePage() {
  return (
    <App>
      <MyAttendance />
    </App>
  );
}

function MyAttendance() {
  const { message } = App.useApp();
  const [data, setData] = useState(null);
  const [month, setMonth] = useState("");
  const [failed, setFailed] = useState(null);
  const [busy, setBusy] = useState(null); // null | "wait" | "location"
  const [problem, setProblem] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/me/attendance", { params: month ? { month } : {} });
      setData(res.data.data);
    } catch (error) {
      setFailed(apiError(error));
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  const mark = async (action) => {
    setProblem(null);
    setBusy("wait");
    const send = (position) => api.post(`/me/attendance/${action}`, position);
    const sendWithLocation = async () => {
      setBusy("location");
      return send(await currentPosition());
    };

    try {
      // On the office Wi-Fi no location is needed, so only ask for it when the API does.
      const res = data.networks.length
        ? await send({}).catch((error) => {
            if (error.response?.data?.code === "LOCATION_REQUIRED") return sendWithLocation();
            throw error;
          })
        : await sendWithLocation();
      message.success(res.data.message, 5);
    } catch (error) {
      setProblem(error.response || error.request ? apiError(error) : error.message);
    } finally {
      setBusy(null);
      load();
    }
  };

  if (failed) return <div className="p-6 text-red-600">{failed}</div>;
  if (!data) return <Spin className="p-10" />;

  const today = data.today;
  const action = !today?.check_in_at ? "check-in" : !today.check_out_at ? "check-out" : null;
  // Leave, holiday or absent, set by the admin
  const decided = today && !today.check_in_at && !["P", "LP", "HP"].includes(today.status);
  const places = [...data.offices, ...data.networks.map((name) => `Wi-Fi ${name}`)].join(", ");

  const columns = [
    { title: "Date", dataIndex: "date", render: (date) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" }) },
    { title: "Status", dataIndex: "status", render: (s) => <Tag color={ATTENDANCE_STATUS[s]?.color}>{ATTENDANCE_STATUS[s]?.label || s}</Tag> },
    { title: "In", dataIndex: "check_in_at", render: formatTime },
    { title: "Out", dataIndex: "check_out_at", render: formatTime },
    { title: "Checked by admin", dataIndex: "verification", render: (v) => v && <Tag color={VERIFICATION[v].color}>{VERIFICATION[v].label}</Tag> },
  ];

  return (
    <div className="p-4 md:p-6 max-w-3xl flex flex-col gap-4">
      <h2 className="text-xl font-semibold">My attendance</h2>

      <div className="bg-white border border-gray-200 rounded-xl p-6 text-center space-y-4">
        <div>
          <div className="text-lg font-medium">
            {new Date(data.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </div>
          <div className="text-sm text-gray-500">
            {data.is_day_off ? "Day off" : `Working hours ${data.shift.start} – ${data.shift.end}`}
          </div>
        </div>

        {today && (
          <div>
            <Tag color={ATTENDANCE_STATUS[today.status]?.color} className="!text-base !px-3 !py-1">
              {ATTENDANCE_STATUS[today.status]?.label || today.status}
            </Tag>
            {today.check_in_at && (
              <div className="text-sm text-gray-600 mt-2">
                In {formatTime(today.check_in_at)}
                {today.check_out_at && ` · Out ${formatTime(today.check_out_at)}`} · {today.place}
              </div>
            )}
          </div>
        )}

        {!data.is_enabled ? (
          <Alert type="info" title="Marking your own attendance is not switched on. Please ask your admin." />
        ) : (
          !decided &&
          action && (
            <>
              <Button type="primary" size="large" block className="!h-14 !text-lg max-w-xs" loading={busy !== null} onClick={() => mark(action)}>
                {busy === "location" ? "Finding your location…" : action === "check-in" ? "Mark attendance" : "Check out"}
              </Button>
              <p className="text-sm text-gray-500">Only works at the office: {places}</p>
            </>
          )
        )}

        {problem && <Alert type="error" showIcon title={problem} className="text-left" />}
      </div>

      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">History</h3>
        <Input
          type="month"
          className="!w-44"
          value={month || data.date.slice(0, 7)}
          onChange={(e) => setMonth(e.target.value)}
        />
      </div>
      <Table rowKey="date" size="small" columns={columns} dataSource={data.records} pagination={false} scroll={{ x: true }} />
    </div>
  );
}
