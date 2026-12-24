"use client";

import { useState } from "react";
import { App, Button, Form, Input, InputNumber, Modal, Select, Space, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import { formatRupees } from "@/lib/formatHelper";
import StudentsModal from "./StudentsModal";

const STATUS = {
  draft: { label: "Draft (hidden)", color: "default" },
  published: { label: "Published", color: "green" },
  archived: { label: "Archived", color: "orange" },
};

export default function CoursesTab({ courses, teachers, loading, reload }) {
  const [editing, setEditing] = useState(null); // null | {} for a new one | course
  const [assigning, setAssigning] = useState(null);
  const [managing, setManaging] = useState(null);

  const columns = [
    {
      title: "Course",
      render: (_, row) => (
        <>
          <div className="font-medium">{row.title}</div>
          <div className="text-xs text-gray-500">{row.short_description}</div>
        </>
      ),
    },
    { title: "Price", dataIndex: "price", render: (price) => (price ? formatRupees(price) : "Free") },
    { title: "Access", dataIndex: "validity_days", render: (days) => (days ? `${days} days` : "No end date") },
    {
      title: "Status",
      dataIndex: "status",
      render: (status) => <Tag color={STATUS[status]?.color}>{STATUS[status]?.label ?? status}</Tag>,
    },
    {
      title: "Teacher",
      render: (_, row) =>
        row.teacher?.name || <span className="text-gray-400">{row.instructor_name || "—"}</span>,
    },
    { title: "Students", dataIndex: "students_count" },
    {
      title: "",
      render: (_, row) => (
        <Space size="small" wrap>
          <Button size="small" onClick={() => setEditing(row)}>
            Edit
          </Button>
          <Button size="small" onClick={() => setAssigning(row)}>
            Teacher
          </Button>
          <Button size="small" type="primary" onClick={() => setManaging(row)}>
            Students
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="flex justify-between items-center mb-3 gap-3">
        <p className="text-sm text-gray-500">
          These are the courses in the app, not the classroom courses under Classes.
        </p>
        <Button type="primary" onClick={() => setEditing({})}>
          Create course
        </Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={courses} loading={loading} scroll={{ x: true }} />

      {editing && (
        <CourseForm
          course={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      {assigning && (
        <TeacherForm
          course={assigning}
          teachers={teachers}
          onClose={() => setAssigning(null)}
          onSaved={() => {
            setAssigning(null);
            reload();
          }}
        />
      )}
      {managing && (
        <StudentsModal
          course={managing}
          onClose={() => {
            setManaging(null);
            reload();
          }}
        />
      )}
    </>
  );
}

function CourseForm({ course, onClose, onSaved }) {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const isNew = !course.id;

  const save = async (values) => {
    // An emptied field clears the value in the app.
    const data = Object.fromEntries(
      Object.entries(values).map(([field, value]) => [field, value === undefined || value === "" ? null : value])
    );

    setSaving(true);
    try {
      const res = isNew
        ? await api.post("/course-app/courses", data)
        : await api.put(`/course-app/courses/${course.id}`, data);
      message.success(res.data.message);
      onSaved();
    } catch (error) {
      message.error(apiError(error));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title={isNew ? "Create course" : `Edit ${course.title}`}
      okText={isNew ? "Create" : "Save"}
      onOk={form.submit}
      onCancel={onClose}
      confirmLoading={saving}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        initialValues={isNew ? { status: "draft", price: 0 } : course}
      >
        <Form.Item name="title" label="Title" rules={[{ required: true }, { min: 3 }, { max: 150 }]}>
          <Input />
        </Form.Item>
        <Form.Item name="short_description" label="Short description" rules={[{ max: 300 }]}>
          <Input />
        </Form.Item>
        <Form.Item name="description" label="Description" rules={[{ max: 10000 }]}>
          <Input.TextArea rows={4} />
        </Form.Item>
        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item name="price" label="Price (₹)" rules={[{ required: true }]}>
            <InputNumber min={0} max={100000} precision={2} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="validity_days" label="Access in days" extra="Empty = no end date">
            <InputNumber min={1} max={3650} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="instructor_name"
            label="Instructor shown in the app"
            rules={[{ required: true }, { min: 2 }, { max: 100 }]}
            extra={course.teacher ? "The name of the course's teacher." : undefined}
          >
            <Input disabled={Boolean(course.teacher)} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={Object.entries(STATUS).map(([value, { label }]) => ({ value, label }))} />
          </Form.Item>
        </div>
        <Form.Item
          name="thumbnail_url"
          label="Picture address"
          rules={[{ type: "url" }, { pattern: /^https:/, message: "Must start with https://" }]}
        >
          <Input placeholder="https://" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function TeacherForm({ course, teachers, onClose, onSaved }) {
  const { message } = App.useApp();
  const [id, setId] = useState(course.teacher?.teacher_id ?? null);
  const [saving, setSaving] = useState(false);
  const available = teachers.filter((teacher) => teacher.has_access);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/course-app/courses/${course.id}/teacher`, { teacher_id: id });
      message.success(res.data.message);
      onSaved();
    } catch (error) {
      message.error(apiError(error));
      setSaving(false);
    }
  };

  return (
    <Modal open title={`Teacher of ${course.title}`} okText="Save" onOk={save} onCancel={onClose} confirmLoading={saving}>
      {course.teacher && !course.teacher.teacher_id && (
        <p className="text-sm text-gray-500 mb-3">
          {course.teacher.name} was set in the app itself. Saving replaces them.
        </p>
      )}
      <Select
        className="w-full"
        placeholder="No teacher"
        allowClear
        value={id}
        onChange={(value) => setId(value ?? null)}
        options={available.map((teacher) => ({ value: teacher.teacher_id, label: teacher.name }))}
        notFoundContent="Give teachers an app login first (tab Teacher logins)."
      />
      <p className="text-sm text-gray-500 mt-3">Students see this teacher&apos;s name on the course.</p>
    </Modal>
  );
}
