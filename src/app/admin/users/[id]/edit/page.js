import { redirect } from "next/navigation";

export default async function EditUserPage({ params }) {
  const { id } = await params;

  redirect(`/admin/staff/${encodeURIComponent(id)}/edit`);
}
