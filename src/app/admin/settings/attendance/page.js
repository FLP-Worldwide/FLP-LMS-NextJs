"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Alert, App, Button, Form, Input, InputNumber, Select, Spin, Switch } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { currentPosition, mapUrl } from "@/lib/location";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AttendanceSettingsPage() {
  return (
    <App>
      <AttendanceSettings />
    </App>
  );
}

function AttendanceSettings() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [settings, setSettings] = useState(null);
  const [failed, setFailed] = useState(null);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const alertPhones = Form.useWatch("alert_phones", form);

  useEffect(() => {
    api
      .get("/attendance-settings")
      .then((res) => setSettings(res.data.data))
      .catch((error) => setFailed(apiError(error)));
  }, []);

  const save = async (values) => {
    setSaving(true);
    try {
      const res = await api.put("/attendance-settings", { ...values, paid_leave_days: values.paid_leave_days ?? null });
      message.success(res.data.message);
      form.setFieldsValue(res.data.data);
    } catch (error) {
      message.error(apiError(error), 6);
    } finally {
      setSaving(false);
    }
  };

  const addHere = async (add) => {
    setLocating(true);
    try {
      const { latitude, longitude, accuracy } = await currentPosition();
      add({ name: "Office", latitude: Number(latitude.toFixed(6)), longitude: Number(longitude.toFixed(6)), radius: 100 });
      if (accuracy > 100) {
        message.warning(`Your location is only exact to ${Math.round(accuracy)} m. Check it on the map, or do this on a phone at the office.`, 8);
      }
    } catch (error) {
      message.error(error.message, 6);
    } finally {
      setLocating(false);
    }
  };

  if (failed) return <div className="p-6 text-red-600">{failed}</div>;
  if (!settings) return <Spin className="p-10" />;

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={save}
      onFinishFailed={() => message.error("Please check the marked fields.")}
      initialValues={settings}
      scrollToFirstError
      className="!p-6 max-w-4xl flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Staff attendance settings</h2>
          <p className="text-sm text-gray-500">Staff mark their own attendance, only when they are at the office.</p>
        </div>
        <Button type="primary" htmlType="submit" loading={saving}>
          Save
        </Button>
      </div>

      <Section title="Self attendance">
        <Form.Item name="is_enabled" label="Staff mark their own attendance" valuePropName="checked" className="!mb-0">
          <Switch />
        </Form.Item>
      </Section>

      <Section
        title="Where attendance can be marked"
        hint="At one of the locations or on one of the networks. A phone's location can be faked by special apps, so check the messages you get."
      >
        <h4 className="font-medium mb-2">Office locations</h4>
        <Form.List name="offices">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }) => (
                <div key={key} className="grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-x-3 items-start">
                  <Form.Item name={[name, "name"]} label="Name" rules={[{ required: true }]}>
                    <Input maxLength={80} />
                  </Form.Item>
                  <Form.Item name={[name, "latitude"]} label="Latitude" rules={[{ required: true }]}>
                    <InputNumber className="!w-full" min={-90} max={90} controls={false} />
                  </Form.Item>
                  <Form.Item name={[name, "longitude"]} label="Longitude" rules={[{ required: true }]}>
                    <InputNumber className="!w-full" min={-180} max={180} controls={false} />
                  </Form.Item>
                  <Form.Item name={[name, "radius"]} label="Within (metres)" rules={[{ required: true }]}>
                    <InputNumber className="!w-full" min={20} max={2000} />
                  </Form.Item>
                  <div className="flex gap-2 md:pt-[30px] pb-4">
                    <Form.Item noStyle shouldUpdate>
                      {({ getFieldValue }) => {
                        const office = getFieldValue(["offices", name]) || {};
                        return (
                          office.latitude != null &&
                          office.longitude != null && (
                            <a href={mapUrl(office.latitude, office.longitude)} target="_blank" rel="noreferrer" className="self-center">
                              Map
                            </a>
                          )
                        );
                      }}
                    </Form.Item>
                    <Button onClick={() => remove(name)}>Remove</Button>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 mb-6">
                <Button loading={locating} onClick={() => addHere(add)}>
                  I am at the office: use my location
                </Button>
                <Button onClick={() => add({ name: "Office", radius: 100 })}>Enter it myself</Button>
              </div>
            </>
          )}
        </Form.List>

        <h4 className="font-medium">Office Wi-Fi / internet</h4>
        <p className="text-sm text-gray-500 mb-2">
          Recognised by the internet address of the office connection, not by the Wi-Fi name. Ask your internet provider
          for a fixed (static) address: with a changing one, staff need the location instead.
        </p>
        <Form.List name="networks">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }) => (
                <div key={key} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-x-3 items-start">
                  <Form.Item name={[name, "name"]} label="Name" rules={[{ required: true }]}>
                    <Input maxLength={80} />
                  </Form.Item>
                  <Form.Item name={[name, "address"]} label="Internet address" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <div className="md:pt-[30px] pb-4">
                    <Button onClick={() => remove(name)}>Remove</Button>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  disabled={!settings.current_network}
                  onClick={() => add({ name: "Office Wi-Fi", address: settings.current_network })}
                >
                  I am on the office Wi-Fi: use this network
                </Button>
                <Button onClick={() => add({ name: "Office Wi-Fi" })}>Enter it myself</Button>
                <span className="text-sm text-gray-500">
                  {settings.current_network
                    ? `You are on ${settings.current_network}. Turn mobile data off first.`
                    : "Your current network cannot be recognised here."}
                </span>
              </div>
            </>
          )}
        </Form.List>
      </Section>

      <Section title="Working hours">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4">
          <Form.Item name="shift_start" label="Start" rules={[{ required: true }]}>
            <Input type="time" />
          </Form.Item>
          <Form.Item name="shift_end" label="End" rules={[{ required: true }]}>
            <Input type="time" />
          </Form.Item>
          <Form.Item name="grace_minutes" label="Late after (minutes)" rules={[{ required: true }]}>
            <InputNumber className="!w-full" min={0} max={180} />
          </Form.Item>
          <Form.Item name="half_day_after" label="Half day after" rules={[{ required: true }]}>
            <Input type="time" />
          </Form.Item>
        </div>
        <Form.Item name="weekly_off" label="Weekly days off">
          <Select mode="multiple" options={WEEKDAYS.map((day) => ({ value: day, label: day }))} />
        </Form.Item>
        <h4 className="font-medium mb-2">Holidays</h4>
        <Form.List name="holidays">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }) => (
                <div key={key} className="flex gap-3 items-start">
                  <Form.Item name={[name, "date"]} rules={[{ required: true, message: "Choose a date" }]}>
                    <Input type="date" aria-label="Holiday date" />
                  </Form.Item>
                  <Form.Item name={[name, "name"]} className="flex-1" rules={[{ required: true, message: "Enter a name" }]}>
                    <Input placeholder="Diwali" maxLength={100} />
                  </Form.Item>
                  <Button onClick={() => remove(name)}>Remove</Button>
                </div>
              ))}
              <Button onClick={() => add({})}>Add holiday</Button>
            </>
          )}
        </Form.List>
      </Section>

      <Section title="WhatsApp messages">
        <Alert
          type="info"
          className="!mb-4"
          title={
            <>
              They are sent from your own WhatsApp account. <Link href="/admin/settings/messages">Set it up here</Link>
            </>
          }
        />
        <Form.Item
          name="alert_phones"
          label="Tell these numbers when somebody marks attendance"
          extra="Type a mobile number and press Enter. Up to 5."
        >
          <Select mode="tags" open={false} suffixIcon={null} maxCount={5} tokenSeparators={[",", " "]} placeholder="9876543210" />
        </Form.Item>
        {alertPhones?.length === 0 && (
          <p className="text-sm text-amber-700 -mt-3 mb-4">Without a number, nobody is told when attendance is marked.</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
          <Form.Item
            name="reminder_enabled"
            label="Remind staff who have not marked"
            valuePropName="checked"
            extra="By WhatsApp, or by email without WhatsApp."
          >
            <Switch />
          </Form.Item>
          <Form.Item name="reminder_interval" label="Every (minutes)" rules={[{ required: true }]}>
            <InputNumber className="!w-full" min={5} max={120} />
          </Form.Item>
          <Form.Item name="reminder_stop_after" label="Stop after (minutes)" rules={[{ required: true }]}>
            <InputNumber className="!w-full" min={0} max={480} />
          </Form.Item>
        </div>
      </Section>

      <Section title="Salary">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="payroll_from_attendance"
            label="Calculate monthly salary from attendance"
            valuePropName="checked"
            extra="Absent and unmarked working days are not paid, half days are paid half. Days off and holidays are paid."
          >
            <Switch />
          </Form.Item>
          <Form.Item name="paid_leave_days" label="Paid leave per month (days)" extra="Empty: every approved leave is paid.">
            <InputNumber className="!w-full" min={0} max={31} />
          </Form.Item>
        </div>
      </Section>
    </Form>
  );
}

function Section({ title, hint, children }) {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-semibold">{title}</h3>
      {hint && <p className="text-sm text-gray-500">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
