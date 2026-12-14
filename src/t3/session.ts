export type Session = {
  httpBaseUrl: string;
  accessToken: string;
  expiresAtMs: number;
};

export type PairingRequest = {
  httpBaseUrl: string;
  code: string;
};

export class SessionExpiredError extends Error {}

const CLIENT_LABEL = "Xbox 360";

export function parsePairingRequest(address: string, typedCode: string): PairingRequest {
  const trimmed = address.trim();
  const tokenMatch = trimmed.match(/[#?&]token=([^&#\s]+)/);
  const withScheme = /^[a-z]+:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  const origin = withScheme.match(/^[a-z]+:\/\/[^/?#\s]+/i)?.[0] ?? withScheme;
  return { httpBaseUrl: origin.toLowerCase(), code: (typedCode.trim() || decodeURIComponent(tokenMatch?.[1] ?? "")).toUpperCase() };
}

function formBody(fields: Record<string, string>) {
  return Object.entries(fields)
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join("&");
}

async function errorMessage(response: Response) {
  const text = await response.text();
  const body = text.startsWith("{") ? JSON.parse(text) : {};
  return body.error_description ?? body.message ?? body.error ?? `HTTP ${response.status}`;
}

export async function pairWithServer({ httpBaseUrl, code }: PairingRequest): Promise<Session> {
  const response = await fetch(`${httpBaseUrl}/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: formBody({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: code,
      subject_token_type: "urn:t3:params:oauth:token-type:environment-bootstrap",
      requested_token_type: "urn:ietf:params:oauth:token-type:access_token",
      client_label: CLIENT_LABEL,
      client_device_type: "desktop",
      client_os: CLIENT_LABEL,
    }),
  });
  if (!response.ok) throw new Error(`Pairing failed: ${await errorMessage(response)}`);
  const { access_token: accessToken, expires_in: expiresInSeconds } = await response.json();
  return { httpBaseUrl, accessToken, expiresAtMs: Date.now() + expiresInSeconds * 1000 };
}

export async function socketUrl({ httpBaseUrl, accessToken }: Session) {
  const response = await fetch(`${httpBaseUrl}/api/auth/websocket-ticket/rpc`, {
    method: "POST",
    headers: { authorization: `Bearer ${accessToken}`, accept: "application/json" },
  });
  if (response.status === 401 || response.status === 403) throw new SessionExpiredError(await errorMessage(response));
  if (!response.ok) throw new Error(`Could not open a session: ${await errorMessage(response)}`);
  const { ticket } = await response.json();
  return `${httpBaseUrl.replace(/^http/, "ws")}/ws?orchestrationProtocol=2&wsTicket=${encodeURIComponent(ticket)}`;
}
