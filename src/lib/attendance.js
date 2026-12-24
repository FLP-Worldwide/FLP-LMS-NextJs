export const ATTENDANCE_STATUS = {
  P: { label: "Present", color: "green" },
  LP: { label: "Late", color: "gold" },
  HP: { label: "Half day", color: "orange" },
  A: { label: "Absent", color: "red" },
  L: { label: "Leave", color: "blue" },
  H: { label: "Holiday", color: "default" },
  S: { label: "Day off", color: "default" },
};

export const VERIFICATION = {
  pending: { label: "Not checked yet", color: "default" },
  verified: { label: "Confirmed", color: "green" },
  rejected: { label: "Fake", color: "red" },
};

export const formatTime = (value) =>
  value ? new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—";
