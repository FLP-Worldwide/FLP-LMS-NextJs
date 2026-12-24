/** Address of a file that the API stored, from the path it returned. */
export function fileUrl(path) {
  if (!path) return null;

  return `${(process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/api\/?$/, "")}/storage/${path}`;
}
