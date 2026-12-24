"use client";

import { useParams } from "next/navigation";
import StaffForm from "@/components/staff/StaffForm";

export default function EditStaffPage() {
  const { id } = useParams(); // user id

  return <StaffForm userId={id} />;
}
