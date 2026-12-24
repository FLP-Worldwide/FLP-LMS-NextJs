/** The message to show for a failed API call: the first validation error, else the API's own message. */
export function apiError(error, fallback = "Something went wrong. Please try again.") {
  const data = error?.response?.data;
  const first = data?.errors && Object.values(data.errors).flat()[0];

  if (first || data?.message) return first || data.message;
  if (error?.code === "ECONNABORTED") return "The server took too long to answer. Please check before trying again.";
  if (error?.request && !error?.response) return "The server could not be reached. Check your connection.";

  return fallback;
}
