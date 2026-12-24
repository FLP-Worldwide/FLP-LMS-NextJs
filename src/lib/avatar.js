import { fileUrl } from "./fileUrl";

/** The student's photo, or their initials drawn here (no names are sent to an outside service). */
export function avatar(photo, ...names) {
  if (photo) return /^https?:/.test(photo) ? photo : fileUrl(photo);

  const initials = names
    .filter(Boolean)
    .map((name) => [...name.trim()][0] ?? "")
    .join("")
    .toUpperCase()
    .replace(/[<>&]/g, "");

  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dbeafe"/><text x="32" y="41" font-family="sans-serif" font-size="26" text-anchor="middle" fill="#1e40af">${initials}</text></svg>`
  )}`;
}
