/**
 * The number a login code was sent to. Kept in the tab, because a phone may load the page again when
 * somebody comes back from WhatsApp with the code.
 */

const KEY = "login-code";
const MINUTES = 10; // as long as the code works

export function sentCode() {
  try {
    const sent = JSON.parse(sessionStorage.getItem(KEY));
    return sent && Date.now() < sent.at + MINUTES * 60 * 1000 ? sent : null;
  } catch {
    return null; // on the server, or storage is not allowed
  }
}

export function keepSentCode(sent) {
  try {
    if (sent) sessionStorage.setItem(KEY, JSON.stringify(sent));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Then it is asked for again.
  }
}
