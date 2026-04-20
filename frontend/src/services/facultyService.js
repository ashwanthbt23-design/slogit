import api from "./api";

export async function setExpertise(payload) {
  const { data } = await api.put("/faculty/expertise", payload);
  return data;
}

export async function listRequests() {
  const { data } = await api.get("/faculty/requests");
  return data;
}

export async function acceptRequest(id) {
  const { data } = await api.post(`/faculty/requests/${id}/accept`);
  return data;
}

export async function rejectRequest(id, payload) {
  const { data } = await api.post(`/faculty/requests/${id}/reject`, payload);
  return data;
}

export async function updateRequest(id, payload) {
  const { data } = await api.put(`/faculty/requests/${id}`, payload);
  return data;
}

