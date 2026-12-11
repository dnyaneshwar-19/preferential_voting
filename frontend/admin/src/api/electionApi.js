export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const adminKey = import.meta.env.VITE_ADMIN_KEY;
  if (adminKey) {
    headers["x-admin-key"] = adminKey;
  }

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
    throw new Error(data.error || `Request failed (${res.status})`);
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

export const listElections = () => request("/election");

export const getElectionDetail = (id) => request(`/election/${id}`);

export const createElection = (payload) =>
  request("/election", { method: "POST", body: payload });

export const addCandidate = (electionId, candidate) => {
  const form = new FormData();
  form.append("name", candidate.name.trim());
  if (candidate.party) form.append("party", candidate.party.trim());
  if (candidate.photoFile) form.append("photo", candidate.photoFile);
  if (candidate.logoFile) form.append("logo", candidate.logoFile);

  return request(`/election/${electionId}/candidates`, {
    method: "POST",
    body: form,
  });
};

export const uploadVoters = (electionId, voterIdsText) =>
  request(`/election/${electionId}/voters`, {
    method: "POST",
    body: { voterIdsText },
  });

export const getVoters = (electionId) => request(`/election/${electionId}/voters`);

export const uploadDemoBallots = (electionId, ballotsText, replace = false) =>
  request(`/election/${electionId}/demo-ballots`, {
    method: "POST",
    body: { ballotsText, replace },
  });

export const getDemoBallots = (electionId) =>
  request(`/election/${electionId}/demo-ballots`);

export const startElection = (electionId) =>
  request(`/election/${electionId}/start`, { method: "PATCH" });

export const stopElection = (electionId) =>
  request(`/election/${electionId}/stop`, { method: "PATCH" });

export const calculateResult = (electionId) =>
  request(`/election/${electionId}/calculate`, { method: "POST" });

export const getResult = (electionId) => request(`/election/${electionId}/result`);
