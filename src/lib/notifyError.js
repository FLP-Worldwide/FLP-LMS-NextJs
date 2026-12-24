/** Shows a failed API call to the user (see components/ui/ErrorNotice). */
export function notifyError(error) {
  window.dispatchEvent(new CustomEvent("app:error", { detail: error }));
}
