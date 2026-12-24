"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Alert, App, Button, Form, Input, InputNumber, Select, Spin, Table } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

const rupees = (value) => `₹ ${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const localDate = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
};

export default function SalaryPaymentPage() {
  const { id } = useParams(); // user id
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [staff, setStaff] = useState(null);
  const [salary, setSalary] = useState(null); // null while loading | {} without a result
  const [problem, setProblem] = useState(null);
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadHistory = useCallback(
    () =>
      api
        .get("/payroll/salary-history", { params: { staff_id: id } })
        .then((res) => setHistory(res.data.data || []))
        .catch((error) => message.error(apiError(error))),
    [id, message]
  );

  useEffect(() => {
    api.get("/staff/all").then((res) => setStaff(res.data.data.find((s) => String(s.user_id) === id) || {})).catch(() => setStaff({}));
    loadHistory();
  }, [id, loadHistory]);

  useEffect(() => {
    let current = true; // the month may change before the answer comes
    setSalary(null);
    setProblem(null);

    api
      .post("/payroll/calculate-salary", { staff_id: id, salary_month: month })
      .then((res) => current && setSalary(res.data.data))
      .catch((error) => {
        if (!current) return;
        setSalary({});
        setProblem(apiError(error));
      });

    return () => {
      current = false;
    };
  }, [id, month]);

  const paid = history.find((h) => h.month === month)?.total_paid || 0;
  const left = Math.max(Math.round(((salary?.net_salary || 0) - paid) * 100) / 100, 0);

  useEffect(() => {
    form.setFieldValue("payment_amount", left || null);
  }, [form, left]);

  const save = async (values) => {
    setSaving(true);
    try {
      const res = await api.post("/payroll/salary-payment", { ...values, staff_id: id, salary_month: month });
      message.success(res.data.message);
      form.resetFields(["comment"]);
      loadHistory();
    } catch (error) {
      message.error(apiError(error), 5);
    } finally {
      setSaving(false);
    }
  };

  const hourly = salary?.salary_type === "hourly";
  const days = salary?.attendance;

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Salary of {staff?.name || "…"}</h2>
          <p className="text-sm text-gray-500">{[staff?.designation, staff?.email].filter(Boolean).join(" · ")}</p>
        </div>
        <Input
          type="month"
          className="!w-44"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          aria-label="Month"
        />
      </div>

      {problem && (
        <Alert
          type="warning"
          showIcon
          title={
            <>
              {problem} <Link href="/admin/payroll/salary-manage">Manage salary</Link>
            </>
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-semibold mb-3">Calculation</h3>
          {!salary && <Spin />}
          {days && (
            <>
              {!days.month_complete && (
                <Alert type="info" className="!mb-3" title="This month is not over yet. The salary can still change with the attendance." />
              )}

              {hourly ? (
                <>
                  <Row label="Hours at the office" value={days.worked_hours} />
                  <Row label="Per hour" value={rupees(salary.basic_or_rate.hourly_rate)} />
                </>
              ) : (
                <>
                  <Row label="Basic salary" value={rupees(salary.basic_or_rate.basic)} />
                  <Row label="Allowances" value={rupees(salary.total_allowance)} />
                </>
              )}
              <Row label="Gross salary" value={rupees(salary.gross_salary)} strong />
              {!hourly && (
                <>
                  <Row label="Fixed deductions" value={`− ${rupees(salary.fixed_deduction)}`} />
                  <Row
                    label={
                      salary.from_attendance
                        ? `Unpaid days: ${days.unpaid_days} of ${days.days_in_month}`
                        : "Unpaid days (attendance is not used, see Settings)"
                    }
                    value={`− ${rupees(salary.attendance_deduction)}`}
                  />
                </>
              )}
              <Row label="Net salary" value={rupees(salary.net_salary)} strong />
              <Row label="Already paid" value={rupees(paid)} />

              <h4 className="font-medium mt-5 mb-2">Attendance</h4>
              <div className="grid grid-cols-2 gap-x-6 text-sm">
                <Row label="Present" value={days.present} />
                <Row label="Late" value={days.late} />
                <Row label="Half days" value={days.half_day} />
                <Row label="Absent" value={days.absent} />
                <Row label="Leave (paid)" value={`${days.leave} (${days.paid_leave})`} />
                <Row label="Days off, holidays" value={days.off_days} />
              </div>
              {days.not_marked > 0 && (
                <Alert
                  type="warning"
                  showIcon
                  className="!mt-3"
                  title={
                    <>
                      {days.not_marked} working days have no attendance{!hourly && salary.from_attendance && " and are not paid"}.{" "}
                      <Link href={`/admin/users/${id}`}>Fill in attendance</Link>
                    </>
                  }
                />
              )}
              {hourly && days.missing_check_outs > 0 && (
                <Alert
                  type="warning"
                  showIcon
                  className="!mt-3"
                  title={`On ${days.missing_check_outs} days they did not check out. These hours are not counted.`}
                />
              )}
            </>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-semibold mb-3">Make payment</h3>
          <Form form={form} layout="vertical" onFinish={save} initialValues={{ payment_date: localDate() }} disabled={!days}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
              <Form.Item name="payment_amount" label="Amount" rules={[{ required: true }]}>
                <InputNumber className="!w-full" min={1} precision={2} prefix="₹" controls={false} />
              </Form.Item>
              <Form.Item name="payment_method" label="Paid by" rules={[{ required: true }]}>
                <Select options={["Cash", "Bank Transfer", "UPI", "Cheque"].map((value) => ({ value, label: value }))} />
              </Form.Item>
              <Form.Item name="payment_date" label="Date" rules={[{ required: true }]}>
                <Input type="date" />
              </Form.Item>
              <Form.Item name="comment" label="Comment">
                <Input />
              </Form.Item>
            </div>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save payment
            </Button>
          </Form>
        </section>
      </div>

      <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
        <h3 className="font-semibold">Payment history</h3>
        {history.length === 0 && <p className="text-sm text-gray-500">No payments yet.</p>}
        {history.map((h) => (
          <div key={h.month}>
            <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
              <b>{new Date(`${h.month}-01`).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
              <span>
                Net {rupees(h.net_salary)} · Paid {rupees(h.total_paid)} · Left {rupees(Math.max(h.remaining_balance, 0))}
              </span>
            </div>
            <Table
              rowKey="payment_id"
              size="small"
              pagination={false}
              scroll={{ x: true }}
              dataSource={h.payments}
              columns={[
                { title: "Date", dataIndex: "payment_date", render: (date) => new Date(date).toLocaleDateString("en-IN") },
                { title: "Amount", dataIndex: "payment_amount", render: rupees },
                { title: "Paid by", dataIndex: "payment_method" },
                { title: "Comment", dataIndex: "comment" },
              ]}
            />
          </div>
        ))}
      </section>
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between gap-4 py-1 text-sm ${strong ? "font-semibold border-t border-gray-100" : ""}`}>
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}
