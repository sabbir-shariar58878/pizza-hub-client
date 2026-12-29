export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("pizzahub_token");
  } catch {
    return null;
  }
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem("pizzahub_token", token);
    else window.localStorage.removeItem("pizzahub_token");
  } catch {
    // ignore storage errors
  }
}

export async function apiFetch(path, options = {}) {
  const { method = "GET", body, token, headers = {}, signal } = options;
  const authToken = token !== undefined ? token : getToken();
  const finalHeaders = { ...headers };
  if (body !== undefined && !(body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
  }
  if (authToken) {
    finalHeaders.Authorization = `Bearer ${authToken}`;
  }

  let resp;
  try {
    resp = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
          ? body
          : JSON.stringify(body),
      credentials: "include",
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new Error(
      "Unable to reach the PizzaHub server. Make sure the API is running."
    );
  }

  const contentType = resp.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await resp.json().catch(() => ({}))
    : await resp.text().catch(() => "");

  if (!resp.ok) {
    const message =
      (data && typeof data === "object" && data.message) ||
      (typeof data === "string" && data) ||
      `Request failed (${resp.status})`;
    const err = new Error(message);
    err.status = resp.status;
    err.data = data;
    throw err;
  }

  return data;
}
