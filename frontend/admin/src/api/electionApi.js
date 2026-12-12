export const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const TOKEN_KEY = "pv_admin_token";

export function getAdminToken() {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}

export function setAdminToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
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
    if (res.status === 401 && path !== "/admin/login") {
      setAdminToken("");
    }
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

export const adminLogin = async (username, password) => {
  const data = await request("/admin/login", {
    method: "POST",
    body: { username, password },
  });
  setAdminToken(data.token);
  return data;
};

export const adminLogout = () => setAdminToken("");

export const getAdminMe = () => request("/admin/me");

export const listElections = () => request("/election");

export const getElectionDetail = (id) => request(`/election/${id}`);

export const createElection = (payload) =>
  request("/election", { method: "POST", body: payload });

export const deleteElection = (id, password) =>
  request(`/election/${id}`, { method: "DELETE", body: { password } });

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

export const uploadVoters = (electionId, votersText) =>
  request(`/election/${electionId}/voters`, {
    method: "POST",
    body: { votersText },
  });

export const getVoters = (electionId) => request(`/election/${electionId}/voters`);

export const approveAllVoters = (electionId) =>
  request(`/election/${electionId}/voters/approve-all`, {
    method: "PATCH",
  });

export const approveVoter = (electionId, voterId) =>
  request(`/election/${electionId}/voters/${encodeURIComponent(voterId)}/approve`, {
    method: "PATCH",
  });

export const rejectVoter = (electionId, voterId) =>
  request(`/election/${electionId}/voters/${encodeURIComponent(voterId)}/reject`, {
    method: "PATCH",
  });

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
