export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body:
      !isFormData && options.body && typeof options.body !== "string"
        ? JSON.stringify(options.body)
        : options.body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function getAssetUrl(assetPath) {
  if (!assetPath) return "";
  if (assetPath.startsWith("http://") || assetPath.startsWith("https://")) {
    return assetPath;
  }
  return `${API_BASE}${assetPath}`;
}

export const getPublicElection = (electionId, token) => {
  const qs = token ? `?token=${encodeURIComponent(token)}` : "";
  return request(`/election/${electionId}/public${qs}`);
};

export const registerVoter = (electionId, { name, dob, password, photoFile, customFields }) => {
  const form = new FormData();
  form.append("name", name.trim());
  form.append("dob", dob);
  form.append("password", password);
  if (photoFile) form.append("photo", photoFile);
  form.append("customFields", JSON.stringify(customFields || {}));

  return request(`/election/${electionId}/register`, {
    method: "POST",
    body: form,
  });
};

export const verifyVoter = (electionId, payload) =>
  request(`/election/${electionId}/verify-voter`, {
    method: "POST",
    body: payload,
  });

export const submitBallot = (electionId, voterId, preferences, token) =>
  request(`/election/${electionId}/vote`, {
    method: "POST",
    body: { voterId, preferences, token },
  });

export const getElectionResult = (electionId) =>
  request(`/election/${electionId}/result`);
