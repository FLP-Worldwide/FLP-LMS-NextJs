"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, App, Button, Modal, Popconfirm, Select, Table, Tag } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";

// Every new student gets a login in the app, so a large batch takes a while.
const LONG = { timeout: 180000 };

export default function StudentsModal({ course, onClose }) {
  const { message } = App.useApp();
  const [assigned, setAssigned] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [batchId, setBatchId] = useState(null);
  const [studentIds, setStudentIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState([]);
  const url = `/course-app/courses/${course.id}/students`;

  const load = useCallback(async () => {
    try {
      const res = await api.get(url);
      setAssigned(res.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [url, message]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    Promise.all([api.get("/batches"), api.get("/students")])
      .then(([batchesRes, studentsRes]) => {
        setBatches(batchesRes.data.data);
        setStudents(studentsRes.data.data);
      })
      .catch((error) => message.error(apiError(error)));
  }, [message]);

  const add = async () => {
    setAdding(true);
    setFailed([]);
    try {
      const res = await api.post(
        url,
        { ...(batchId && { batch_id: batchId }), ...(studentIds.length && { student_ids: studentIds }) },
        LONG
      );
      const { counts, results } = res.data.data;
      message[counts.failed ? "warning" : "success"](res.data.message, 5);
      setFailed(results.filter((row) => row.result === "failed"));
      setBatchId(null);
      setStudentIds([]);
    } catch (error) {
      message.error(apiError(error), 5);
    } finally {
      setAdding(false);
      load();
    }
  };

  const remove = async (row) => {
    try {
      const res = await api.delete(`${url}/${row.external_id}`);
      message.success(res.data.message);
      load();
    } catch (error) {
      message.error(apiError(error));
    }
  };

  const columns = [
    {
      title: "Student",
      render: (_, row) => (
        <>
          <div>{row.name || "Unnamed"}</div>
          <div className="text-xs text-gray-500">{row.admission_no || "Not from your student list"}</div>
        </>
      ),
    },
    { title: "Logs in with", dataIndex: "phone" },
    {
      title: "Access until",
      dataIndex: "expires_at",
      render: (date) => (date ? new Date(date).toLocaleDateString("en-IN") : "No end date"),
    },
    {
      title: "",
      align: "right",
      render: (_, row) =>
        row.assigned_here ? (
          <Popconfirm title="Remove this course from the student?" onConfirm={() => remove(row)}>
            <Button size="small" danger>
              Remove
            </Button>
          </Popconfirm>
        ) : (
          <Tag>Given in the app</Tag>
        ),
    },
  ];

  return (
    <Modal open width={800} title={`Students of ${course.title}`} footer={null} onCancel={onClose}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <Select
          placeholder="Add a whole batch"
          allowClear
          showSearch
          optionFilterProp="label"
          value={batchId}
          onChange={(id) => setBatchId(id ?? null)}
          options={batches.map((batch) => ({ value: batch.id, label: batch.name || batch.batch_name }))}
        />
        <Select
          mode="multiple"
          placeholder="Add single students"
          optionFilterProp="label"
          maxTagCount="responsive"
          value={studentIds}
          onChange={setStudentIds}
          options={students.map((student) => ({
            value: student.id,
            label: [
              student.name || [student.first_name, student.last_name].filter(Boolean).join(" "),
              student.admission_no,
            ]
              .filter(Boolean)
              .join(" · "),
          }))}
        />
      </div>
      <Button type="primary" className="mb-4" loading={adding} disabled={!batchId && !studentIds.length} onClick={add}>
        Give this course
      </Button>

      {failed.length > 0 && (
        <Alert
          className="mb-4"
          type="warning"
          showIcon
          title={`${failed.length} not added`}
          description={
            <ul className="max-h-40 overflow-auto">
              {failed.map((row) => (
                <li key={row.student_id}>
                  {row.name}: {row.message}
                </li>
              ))}
            </ul>
          }
        />
      )}

      <Table
        rowKey="external_id"
        size="small"
        columns={columns}
        dataSource={assigned}
        loading={loading}
        scroll={{ x: true }}
      />
    </Modal>
  );
}
