export const API_BASE =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body:
      options.body && typeof options.body !== "string"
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
