import api from "./api";

export async function getFacultyStats() {
  const { data } = await api.get("/faculty/stats");
  return data;
}

export async function setExpertise(expertise) {
  const { data } = await api.put("/faculty/expertise", { expertise });
  return data;
}

export async function getMyRequests(status) {
  const { data } = await api.get("/faculty/requests", { params: status ? { status } : {} });
  return data;
}

export async function getAllMyRequests(status) {
  const { data } = await api.get("/faculty/requests/all", { params: status ? { status } : {} });
  return data;
}

export async function acceptRequest(id) {
  const { data } = await api.post(`/faculty/requests/${id}/accept`);
  return data;
}

export async function rejectRequest(id, feedback) {
  const { data } = await api.post(`/faculty/requests/${id}/reject`, { feedback });
  return data;
}

export async function updateProgressNote(id, payload) {
  const { data } = await api.put(`/faculty/requests/${id}`, payload);
  return data;
}
