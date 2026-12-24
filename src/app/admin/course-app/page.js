"use client";

import { useCallback, useEffect, useState } from "react";
import { App, Tabs } from "antd";
import { api } from "@/utils/api";
import { apiError } from "@/lib/apiError";
import CoursesTab from "./CoursesTab";
import TeachersTab from "./TeachersTab";

/**
 * Manages the institute's external course app. Everything here is read from and saved in that
 * app; only the match between people here and accounts there is stored in the LMS.
 */
export default function CourseAppPage() {
  return (
    <App>
      <CourseApp />
    </App>
  );
}

function CourseApp() {
  const { message } = App.useApp();
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [coursesRes, teachersRes] = await Promise.all([
        api.get("/course-app/courses"),
        api.get("/course-app/teachers"),
      ]);
      setCourses(coursesRes.data.data);
      setTeachers(teachersRes.data.data);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold">Course App</h2>
      <p className="text-sm text-gray-500 mb-2">Courses, teachers and students of your mobile app.</p>

      <Tabs
        items={[
          {
            key: "courses",
            label: "Courses",
            children: <CoursesTab courses={courses} teachers={teachers} loading={loading} reload={load} />,
          },
          {
            key: "teachers",
            label: "Teacher logins",
            children: <TeachersTab teachers={teachers} loading={loading} reload={load} />,
          },
        ]}
      />
    </div>
  );
}
