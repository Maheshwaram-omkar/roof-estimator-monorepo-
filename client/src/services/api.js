// In development, use Vite's proxy so requests stay on the same origin. Set
// VITE_API_URL to the deployed API base URL (for example, https://api.example.com/api)
// when the client and API are hosted separately.
const API_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
      },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch {
    throw new Error("Unable to reach the estimator service. Make sure the API server is running and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }
  return data;
}

export const api = {
  getConfig: () => request("/config"),
  submitLead: (body) => request("/leads", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  getLeads: (token) => request("/leads", { token }),
  updateConfig: (token, body) => request("/config", { method: "PUT", token, body })
};
