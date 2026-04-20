import api from "./api";

export async function getAnalytics() {
  const { data } = await api.get("/admin/analytics");
  return data;
}

export async function listUsers(role) {
  const { data } = await api.get("/admin/users", { params: role ? { role } : {} });
  return data;
}

export async function createUser(payload) {
  const { data } = await api.post("/admin/users", payload);
  return data;
}

export async function updateUser(id, payload) {
  const { data } = await api.put(`/admin/users/${id}`, payload);
  return data;
}

export async function deleteUser(id) {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
}
