/**
 * Server side: the API's token works for an hour. While somebody keeps using the panel, it is exchanged
 * for a new one, so they stay logged in (see POST /refresh in the API).
 */

const EARLY = 2 * 60 * 1000;

export function runsOut(accessToken) {
  try {
    const payload = JSON.parse(Buffer.from(accessToken.split(".")[1], "base64url").toString());

    return Date.now() > payload.exp * 1000 - EARLY;
  } catch {
    return true;
  }
}

// A page asks for the session several times at once; those share one renewal.
const renewals = new Map();

/** @returns {Promise<{ accessToken?: string, ended?: boolean }>} neither one when the API did not answer */
export function renewToken(accessToken) {
  if (!renewals.has(accessToken)) {
    renewals.set(accessToken, ask(accessToken).finally(() => renewals.delete(accessToken)));
  }

  return renewals.get(accessToken);
}

async function ask(accessToken) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/refresh`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    // Not used for 30 days, or the password was changed
    if (response.status === 401) return { ended: true };

    return { accessToken: (await response.json())?.data?.access_token };
  } catch {
    return {};
  }
}
